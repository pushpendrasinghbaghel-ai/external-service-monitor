// Type definitions for External Service Monitor

export interface ExternalService {
  id: string;
  serviceName: string; // Internal service making the call
  externalDomain: string; // External domain/URL
  direction: 'outbound' | 'inbound';
  requestCount: number;
  avgLatency: number;
  errorRate: number;
  errorCount: number;
  throughput: number; // bytes
  lastSeen: string; // ISO timestamp
  protocol?: string;
  method?: string;
  statusCode?: number;
  entityId?: string; // For deep linking
  traceId?: string; // Sample trace ID
}

export interface MiddlewareFlow {
  id: string;
  middlewareName: string;
  middlewareType: 'API Gateway' | 'ESB' | 'Load Balancer' | 'Proxy' | 'Other';
  upstreamService: string;
  downstreamService: string;
  requestCount: number;
  avgLatency: number;
  latencyAdded: number; // Additional latency from middleware
  errorRate: number;
  entityId?: string;
}

export interface TopologyNode {
  id: string;
  label: string;
  type: 'internal' | 'external' | 'middleware';
  requestCount: number;
  errorRate: number;
  avgLatency: number;
  entityId?: string;
}

export interface TopologyEdge {
  source: string;
  target: string;
  requestCount: number;
  errorRate: number;
  avgLatency: number;
  direction: 'outbound' | 'inbound';
}

export interface TopologyData {
  nodes: TopologyNode[];
  edges: TopologyEdge[];
}

export interface FilterOptions {
  timeRange: string;
  direction: 'all' | 'outbound' | 'inbound';
  services: string[];
  middleware: string[];
  externalDomains: string[];
  minRequestCount?: number;
  minErrorRate?: number;
}

export interface AppSettings {
  internalIpRanges: string[]; // e.g., ["10.0.0.0/8", "172.16.0.0/12"]
  internalDomains: string[]; // e.g., ["*.internal.company.com", "*.local"]
  middlewarePatterns: MiddlewarePattern[];
  excludedDomains: string[]; // Domains to ignore
}

export interface MiddlewarePattern {
  id: string;
  name: string;
  serviceNamePattern: string; // Regex or wildcard pattern
  type: 'API Gateway' | 'ESB' | 'Load Balancer' | 'Proxy' | 'Other';
}

export interface DashboardStats {
  totalOutbound: number;
  totalInbound: number;
  totalMiddleware: number;
  avgResponseTime: number;
  errorRate: number;
  topExternalServices: Array<{
    domain: string;
    count: number;
    errorRate: number;
  }>;
  topInternalServices: Array<{
    service: string;
    count: number;
    errorRate: number;
  }>;
}

export interface UseQueryResult<T> {
  data: T;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}
