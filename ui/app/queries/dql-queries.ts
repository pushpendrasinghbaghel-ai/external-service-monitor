// DQL Queries for External Service Monitor

import type { FilterOptions } from '../types';

/**
 * Build time range clause for DQL queries
 */
export const buildTimeRange = (timeRange: string): string => {
  const timeMap: Record<string, string> = {
    '15m': 'from: now()-15m, to: now()',
    '1h': 'from: now()-1h, to: now()',
    '2h': 'from: now()-2h, to: now()',
    '3h': 'from: now()-3h, to: now()',
    '6h': 'from: now()-6h, to: now()',
    '12h': 'from: now()-12h, to: now()',
    '24h': 'from: now()-24h, to: now()',
    '7d': 'from: now()-7d, to: now()',
    '30d': 'from: now()-30d, to: now()',
  };
  return timeMap[timeRange] || 'from: now()-24h, to: now()';
};

/**
 * Query to detect outbound external calls
 * Identifies HTTP calls leaving the data center to external services
 */
export const OUTBOUND_EXTERNAL_QUERY = (filters: FilterOptions, internalDomains: string[]) => {
  const timeRange = buildTimeRange(filters.timeRange);
  
  // Build domain exclusion filter
  const domainExclusions = internalDomains.map(domain => 
    `NOT(matchesValue(http.url, "${domain}"))`
  ).join(' AND ');
  
  return `
fetch spans, ${timeRange}
| filter span.kind == "client" OR span.kind == "producer"
| filter isNotNull(http.url) OR isNotNull(rpc.service)
| fieldsAdd 
    destination = coalesce(http.url, rpc.service, messaging.destination),
    method = http.method,
    statusCode = http.status_code,
    isError = if(isNotNull(error.type) OR http.status_code >= 400, then: true, else: false)
| filter isNotNull(destination)
${domainExclusions ? `| filter ${domainExclusions}` : ''}
| summarize 
    requestCount = count(),
    avgDuration = avg(duration),
    errorCount = countIf(isError == true),
    totalBytes = sum(http.response.body.size),
    sampleTraceId = takeAny(trace.id),
    sampleTimestamp = takeAny(timestamp),
    by: { 
        dt.entity.service,
        destination,
        method,
        statusCode
    }
| fieldsAdd errorRate = (errorCount * 100.0) / requestCount
| sort requestCount desc
| limit 1000
  `.trim();
};

/**
 * Query to detect inbound external calls
 * Identifies calls from EXTERNAL sources (outside data center) to INTERNAL services
 * External = source IP NOT in configured internal IP ranges
 */
export const INBOUND_EXTERNAL_QUERY = (filters: FilterOptions, internalIpRanges: string[]) => {
  const timeRange = buildTimeRange(filters.timeRange);
  
  // Build comprehensive IP range filters to identify external sources
  // For each internal range like "10.0.0.0/8", we check if source IP does NOT match
  const ipRangeFilters = internalIpRanges.map(range => {
    // Handle exact IP match (e.g., "127.0.0.1/32" or "127.0.0.1")
    if (range.includes('/32') || !range.includes('/')) {
      const ip = range.replace('/32', '');
      return `sourceIP != "${ip}"`;
    }
    
    // Extract CIDR notation (e.g., "10.0.0.0/8" -> ["10", "0", "0", "0", "8"])
    const [ip, cidr] = range.split('/');
    const octets = ip.split('.');
    const bits = parseInt(cidr || '24', 10);
    
    // Build filter based on CIDR
    if (bits <= 8) {
      // /8 means first octet only (e.g., "10.*")
      return `NOT(matchesValue(sourceIP, "${octets[0]}.*"))`;
    } else if (bits <= 16) {
      // /16 means first two octets (e.g., "172.16.*")
      return `NOT(matchesValue(sourceIP, "${octets[0]}.${octets[1]}.*"))`;
    } else if (bits <= 24) {
      // /24 means first three octets (e.g., "192.168.1.*")
      return `NOT(matchesValue(sourceIP, "${octets[0]}.${octets[1]}.${octets[2]}.*"))`;
    } else {
      // /32 or higher means exact IP
      return `sourceIP != "${ip}"`;
    }
  }).join(' AND ');
  
  return `
fetch spans, ${timeRange}
| filter span.kind == "server" OR span.kind == "consumer"
| filter isNotNull(request_attribute.SourceIP)
| fieldsAdd 
    sourceIP = request_attribute.SourceIP,
    targetService = dt.entity.service,
    serviceName = endpoint.name,
    route = url.path,
    method = http.request.method,
    statusCode = http.response.status_code,
    isError = http.response.status_code >= 400,
    // Add service metadata for segmentation
    serviceType = service.type,
    namespace = k8s.namespace.name,
    hostName = host.name
| filter ${ipRangeFilters || 'true'}  // Filter to only external sources
| summarize 
    requestCount = count(),
    avgDuration = avg(duration) / 1000000,
    errorCount = countIf(isError == true),
    sampleTraceId = takeAny(trace.id),
    sampleTimestamp = takeAny(timestamp),
    uniqueSources = collectDistinct(sourceIP),
    by: { 
        dt.entity.service,
        serviceName,
        namespace,
        sourceIP,
        route,
        method,
        statusCode
    }
| fieldsAdd 
    errorRate = (errorCount * 100.0) / requestCount,
    // Flag services receiving external traffic
    receivingExternalTraffic = true
| sort requestCount desc
| limit 1000
  `.trim();
};

/**
 * Query to detect middleware flows
 * Identifies middleware components and their upstream/downstream relationships
 */
export const MIDDLEWARE_FLOW_QUERY = (filters: FilterOptions, middlewarePatterns: string[]) => {
  const timeRange = buildTimeRange(filters.timeRange);
  
  // Build middleware filter from patterns
  const middlewareFilter = middlewarePatterns.length > 0
    ? middlewarePatterns.map(pattern => `matchesValue(dt.entity.service, "${pattern}")`).join(' OR ')
    : 'contains(service.name, "gateway") OR contains(service.name, "datapower") OR contains(service.name, "esb") OR contains(service.name, "proxy")';
  
  return `
fetch spans, ${timeRange}
| filter ${middlewareFilter}
| fieldsAdd 
    isError = if(isNotNull(error.type) OR http.status_code >= 400, then: true, else: false)
| summarize 
    requestCount = count(),
    avgDuration = avg(duration),
    errorCount = countIf(isError == true),
    sampleTraceId = takeAny(trace.id),
    by: { 
        middlewareService = dt.entity.service,
        upstreamService = parent.service.name,
        downstreamService = child.service.name
    }
| fieldsAdd errorRate = (errorCount * 100.0) / requestCount
| sort requestCount desc
| limit 500
  `.trim();
};

/**
 * Query for dashboard statistics
 * Provides aggregated metrics for the dashboard overview
 */
export const DASHBOARD_STATS_QUERY = (filters: FilterOptions) => {
  const timeRange = buildTimeRange(filters.timeRange);
  
  return `
fetch spans, ${timeRange}
| filter isNotNull(http.url) OR isNotNull(http.client_ip)
| fieldsAdd 
    isOutbound = if(span.kind == "client" OR span.kind == "producer", then: true, else: false),
    isInbound = if(span.kind == "server" OR span.kind == "consumer", then: true, else: false),
    isError = if(isNotNull(error.type) OR http.status_code >= 400, then: true, else: false),
    externalDomain = if(isNotNull(http.url), then: http.url, else: ""),
    clientIP = if(isNotNull(http.client_ip), then: http.client_ip, else: "")
| summarize 
    totalRequests = count(),
    outboundCount = countIf(isOutbound == true),
    inboundCount = countIf(isInbound == true),
    errorCount = countIf(isError == true),
    avgDuration = avg(duration),
    by: { 
        dt.entity.service
    }
| fieldsAdd errorRate = (errorCount * 100.0) / totalRequests
| sort totalRequests desc
  `.trim();
};

/**
 * Query to get service entity names
 * Fetches human-readable service names from entity IDs
 */
export const SERVICE_NAMES_QUERY = (entityIds: string[]) => {
  const filterConditions = entityIds.map(id => `id == "${id}"`).join(' OR ');
  
  return `
fetch dt.entity.service
| filter ${filterConditions}
| fields id, entity.name
  `.trim();
};

/**
 * Query to get all external domains (for filter dropdown)
 */
export const EXTERNAL_DOMAINS_QUERY = (filters: FilterOptions) => {
  const timeRange = buildTimeRange(filters.timeRange);
  
  return `
fetch spans, ${timeRange}
| filter span.kind == "client" AND isNotNull(http.url)
| fieldsAdd domain = http.url
| summarize count = count(), by: { domain }
| sort count desc
| limit 100
  `.trim();
};
