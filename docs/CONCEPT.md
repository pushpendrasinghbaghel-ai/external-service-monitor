# External Service Monitor - Concept Note

## Executive Summary
The External Service Monitor is a Dynatrace App designed to provide comprehensive visibility into all external service communications crossing your data center boundaries. It tracks both inbound and outbound calls, monitors middleware flows, and visualizes the complete topology of external service dependencies.

## Business Problem
Organizations need clear visibility into:
1. **Outbound Traffic**: Which external services are called from internal systems (APIs, cloud services, partners)
2. **Inbound Traffic**: Which external sources are accessing internal services
3. **Middleware Flows**: How calls are routed through middleware components like IBM DataPower, API Gateways, ESBs
4. **Security & Compliance**: Identifying unauthorized external connections
5. **Cost Management**: Understanding external API usage and associated costs
6. **Performance Impact**: Analyzing latency and errors in external dependencies

## Solution Overview

### Core Capabilities

#### 1. External Service Discovery
- **Outbound Calls Detection**: Identify all HTTP/HTTPS calls leaving the data center
  - Cloud service APIs (AWS, Azure, GCP)
  - Third-party SaaS providers
  - Partner APIs
  - Public APIs
- **Inbound Calls Detection**: Track external traffic entering the data center
  - Customer applications
  - Partner systems
  - Public internet traffic
  - Mobile/web clients

#### 2. Middleware Flow Visualization
- Track calls through middleware components:
  - IBM DataPower Gateway
  - API Management Gateways
  - Enterprise Service Bus (ESB)
  - Load Balancers
  - Reverse Proxies

#### 3. Topology Visualization
- Interactive service flow diagram showing:
  - Source services (internal)
  - Middleware layers
  - Destination services (external)
  - Call direction (inbound/outbound)
  - Call volume and performance metrics

#### 4. Filtering & Time Selection
- **Time Range Selector**: Last 15m, 1h, 3h, 6h, 12h, 24h, 7d, custom
- **Filter Options**:
  - Direction: Inbound, Outbound, Both
  - Middleware: Filter by specific middleware components
  - Service Name: Filter by internal service
  - External Domain: Filter by external service domain
  - Performance: Error rate, latency thresholds
  - Protocol: HTTP, HTTPS, gRPC, etc.

#### 5. Metrics & Analytics
- **Call Metrics**:
  - Request count
  - Request rate (per second)
  - Response time (avg, p50, p90, p95, p99)
  - Error rate
  - Throughput (bytes in/out)
  
- **Top Lists**:
  - Top external services by call volume
  - Top internal services making external calls
  - Top middleware components by traffic
  - Top errors by external service
  - Slowest external dependencies

#### 6. Configuration & Settings
- **Data Center Boundary Definition**:
  - Define internal IP ranges
  - Define internal domain patterns
  - Mark specific services as internal/external
  
- **Middleware Configuration**:
  - Register middleware components (DataPower, API Gateway)
  - Define middleware detection rules
  
- **Alert Thresholds**:
  - High external call volume
  - New external dependencies detected
  - Middleware performance degradation

## Technical Implementation

### Data Source: Dynatrace Distributed Traces
Use DQL queries on `fetch spans` to identify:
1. **External Outbound**: Spans where destination is outside defined boundaries
2. **External Inbound**: Entry spans where source is external
3. **Middleware**: Spans with specific service names or tags

### DQL Query Strategy

```dql
// Outbound External Calls
fetch spans
| filter span.kind == "CLIENT" OR span.kind == "PRODUCER"
| filter isNotNull(http.url) OR isNotNull(rpc.service)
| fieldsAdd 
    destination = coalesce(http.url, rpc.service, messaging.destination),
    isExternal = NOT(matchesValue(http.url, "*.internal.company.com")) 
| filter isExternal == true
| summarize 
    count = count(),
    avgDuration = avg(duration),
    errorCount = countIf(error.type != ""),
    by: { 
        dt.entity.service, 
        destination,
        http.method
    }
```

```dql
// Inbound External Calls  
fetch spans
| filter span.kind == "SERVER" OR span.kind == "CONSUMER"
| filter isNotNull(http.client_ip)
| fieldsAdd 
    sourceIP = http.client_ip,
    isExternal = NOT(matchesValue(sourceIP, "10.*") OR matchesValue(sourceIP, "172.*"))
| filter isExternal == true
| summarize 
    count = count(),
    avgDuration = avg(duration),
    errorCount = countIf(error.type != ""),
    by: { 
        dt.entity.service,
        sourceIP,
        http.route
    }
```

```dql
// Middleware Flow
fetch spans
| filter contains(service.name, "datapower") 
    OR contains(service.name, "gateway")
    OR contains(service.name, "esb")
| summarize 
    count = count(),
    avgDuration = avg(duration),
    by: { 
        dt.entity.service,
        upstream = parent.service.name,
        downstream = child.service.name
    }
```

### UI Components

#### Pages
1. **Dashboard (Home)**: Overview metrics and key insights
2. **Topology View**: Interactive service flow diagram
3. **Outbound Calls**: Detailed table of outbound external calls
4. **Inbound Calls**: Detailed table of inbound external calls
5. **Middleware Flows**: Middleware-specific analysis
6. **Settings**: Configuration page

#### Key React Components
- `TopologyGraph`: D3.js/Cytoscape visualization
- `TimeRangeSelector`: Dynatrace DatetimePicker component
- `FilterBar`: Multi-select filters for direction, middleware, services
- `ExternalServiceTable`: Data table with metrics
- `MiddlewareFlowChart`: Sankey diagram for middleware flows
- `SettingsForm`: Configuration UI with form validation

### Dynatrace SDK Usage
- **@dynatrace-sdk/client-query**: DQL query execution
- **@dynatrace-sdk/navigation**: Deep linking to traces and entities
- **@dynatrace/strato-components-preview**: UI components
- **@dynatrace-sdk/app-environment**: Environment and settings APIs

## Success Criteria
1. ✅ Correctly identify external vs internal calls based on configuration
2. ✅ Display topology showing complete service flow
3. ✅ Filter by time range, direction, and middleware
4. ✅ Show top external dependencies with metrics
5. ✅ Provide settings page for boundary configuration
6. ✅ Deep link to distributed traces for investigation
7. ✅ Load within 3 seconds for 24h time range
8. ✅ Handle 1000+ external services efficiently

## Future Enhancements
- Export topology as PNG/SVG
- Cost estimation for external API calls
- Anomaly detection for unusual external patterns
- Compliance dashboard (GDPR, data residency)
- Automated external service catalog
- Integration with service registry

## Target Environment
- **Demo Environment**: https://demo.apps.dynatrace.com
- **Development**: Local dev server (http://localhost:3000/ui)
- **Deployment**: Dynatrace App Engine

## Dependencies
- Node.js 22 (officially supported)
- dt-app CLI 1.3.1+
- React 18+
- TypeScript 5+
- Dynatrace SDK 1.x

---
*Document Version: 1.0*  
*Last Updated: January 9, 2026*
