# External Service Monitor - AI Agent Guide

## Project Overview

The **External Service Monitor** is a Dynatrace AppEngine application designed to track and analyze external service interactions (outbound/inbound calls) and identify middleware components in distributed systems.

### Core Technologies

- **Dynatrace AppEngine**: Cloud-native app platform running on Dynatrace infrastructure
- **Grail (Smartscape)**: Unified data lakehouse storing logs, metrics, traces, and topology
- **DQL (Dynatrace Query Language)**: SQL-like language for querying Grail data
- **Strato Design System**: Official Dynatrace UI component library
- **React Hooks SDK**: Higher-level abstractions over platform APIs

## Architecture

```
┌─────────────────────────────────────────────────────┐
│  External Service Monitor App                       │
├─────────────────────────────────────────────────────┤
│  UI (React + TypeScript)                            │
│    ├── Pages (Dashboard, Outbound, Inbound, etc.)  │
│    ├── Components (Tables, Cards, Filters)         │
│    ├── Hooks (useExternalServices, useDql)         │
│    └── Queries (DQL queries)                        │
├─────────────────────────────────────────────────────┤
│  Dynatrace Platform Services                        │
│    ├── Grail (Data Storage)                        │
│    ├── DQL Query Engine                            │
│    ├── User App State (Settings Persistence)       │
│    └── Navigation & Identity                       │
└─────────────────────────────────────────────────────┘
```

## Key Features

1. **Outbound External Calls**: Track HTTP/HTTPS calls from internal services to external domains
2. **Inbound External Calls**: Monitor incoming traffic from external IPs to internal services
3. **Middleware Flow Detection**: Identify API gateways, ESBs, and middleware components
4. **User Settings**: Persist user preferences (IP ranges, domain patterns, middleware configurations)

## Development Guidelines

### Strato Design System

**CRITICAL**: Always import Strato components from subdirectories, NEVER from package root:

```typescript
// ❌ WRONG - Will fail ESLint
import { Button, Text } from '@dynatrace/strato-components';

// ✅ CORRECT - Import from subdirectories
import { Button } from '@dynatrace/strato-components/buttons';
import { Text } from '@dynatrace/strato-components/typography';
import { Flex } from '@dynatrace/strato-components/layouts';
import { ProgressCircle } from '@dynatrace/strato-components/progress';
```

**Common Strato Packages**:
- `@dynatrace/strato-components/*` - Stable components
- `@dynatrace/strato-components-preview/*` - Preview/experimental components
- `@dynatrace/strato-design-tokens/*` - Colors, spacing, typography tokens
- `@dynatrace/strato-icons` - Icon components

**Design Tokens**:
```typescript
// Use design tokens for consistency
import { Colors } from '@dynatrace/strato-design-tokens/colors';
import { Borders } from '@dynatrace/strato-design-tokens/borders';
import { BoxShadows } from '@dynatrace/strato-design-tokens/shadows';

const cardStyle = {
  border: Borders.Neutral.Border,
  boxShadow: BoxShadows.Card.Elevated,
  backgroundColor: Colors.Background.Surface.Default,
};
```

### React Hooks SDK

**PREFER** React hooks over low-level clients for cleaner, more maintainable code:

#### Data Querying (DQL)

```typescript
// ✅ PREFERRED - Using useDql hook
import { useDql } from '@dynatrace-sdk/react-hooks';

const { data, error, isLoading, refetch } = useDql({
  body: {
    query: 'fetch logs | filter status == "ERROR" | limit 100',
    requestTimeoutMilliseconds: 60000,
  },
});

// ❌ AVOID - Using low-level client (use only when hooks don't fit)
import { queryExecutionClient } from '@dynatrace-sdk/client-query';
const response = await queryExecutionClient.queryExecute({ body: { query } });
```

#### State Management

```typescript
// ✅ PREFERRED - Using state hooks
import { useUserAppState, useSetUserAppState } from '@dynatrace-sdk/react-hooks';

function MyComponent() {
  const [settings, , loading] = useUserAppState('settings', defaultSettings);
  const setSettings = useSetUserAppState('settings');
  
  // Simple synchronous update
  const save = () => setSettings(newSettings);
}

// ❌ AVOID - Using low-level client
import { stateClient } from '@dynatrace-sdk/client-state';
const state = await stateClient.getUserAppState({ key: 'settings' });
await stateClient.setUserAppState({ key: 'settings', body: { value: JSON.stringify(data) } });
```

#### Other Useful Hooks

```typescript
// Document storage
import { useDocument, useSetDocument } from '@dynatrace-sdk/react-hooks';
const [doc, , loading] = useDocument('my-doc');
const setDoc = useSetDocument('my-doc');

// App-wide state (shared across users)
import { useAppState, useSetAppState } from '@dynatrace-sdk/react-hooks';
const [state] = useAppState('key', defaultValue);
const setState = useSetAppState('key');

// User preferences
import { useUserTheme } from '@dynatrace-sdk/react-hooks';
const theme = useUserTheme(); // 'light' | 'dark'
```

### DQL Query Patterns

**Best Practices**:
1. Always set timeouts: `requestTimeoutMilliseconds: 60000`
2. Use `limit` to prevent excessive data: `| limit 1000`
3. Filter early for performance: `| filter timestamp >= now() - 1h`
4. Use entity filters: `| filter dt.entity.service == "SERVICE-123"`

**Common Patterns**:

```typescript
// Fetch spans with filters
const query = `
  fetch spans, from: now()-1h
  | filter span.kind == "client"
  | filter http.url contains "external"
  | summarize 
      requestCount = count(),
      avgDuration = avg(duration),
      errorCount = countIf(status_code >= 400)
    by { destination = http.url, dt.entity.service }
  | sort requestCount desc
  | limit 50
`;

// Fetch metrics timeseries
const metricsQuery = `
  timeseries {
    avg(builtin:service.response.time),
    errorRate = avg(builtin:service.errors.server.rate)
  }, by: { dt.entity.service }
`;

// Fetch entity data
const entityQuery = `
  fetch dt.entity.service
  | filter id in ("SERVICE-123", "SERVICE-456")
  | fields id, entity.name, tags
`;
```

### TypeScript Types

Define types in `ui/app/types/index.ts`:

```typescript
export interface ExternalService {
  id: string;
  serviceName: string;
  externalDomain: string;
  direction: 'inbound' | 'outbound';
  requestCount: number;
  avgLatency: number;
  errorRate: number;
  errorCount: number;
  throughput: number;
  lastSeen: string;
  method?: string;
  statusCode?: string;
  entityId: string;
  traceId?: string;
}

export interface UseQueryResult<T> {
  data: T;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}
```

### Component Structure

**Page Components** (`ui/app/pages/`):
```tsx
import React from 'react';
import { Page, TitleBar } from '@dynatrace/strato-components-preview/layouts';
import { Heading } from '@dynatrace/strato-components/typography';
import { useDql } from '@dynatrace-sdk/react-hooks';

export function MyPage() {
  const { data, isLoading, error } = useDql({ body: { query: '...' } });
  
  return (
    <Page>
      <TitleBar>
        <Heading>Page Title</Heading>
      </TitleBar>
      <Page.Main>
        {/* Content */}
      </Page.Main>
    </Page>
  );
}
```

**Reusable Components** (`ui/app/components/`):
```tsx
import { DataTable } from '@dynatrace/strato-components-preview/tables';
import { Text } from '@dynatrace/strato-components/typography';

export function MyTable({ data }: { data: MyData[] }) {
  return (
    <DataTable>
      <DataTable.Header>
        <DataTable.HeaderRow>
          <DataTable.HeaderCell>Name</DataTable.HeaderCell>
          <DataTable.HeaderCell>Count</DataTable.HeaderCell>
        </DataTable.HeaderRow>
      </DataTable.Header>
      <DataTable.Body>
        {data.map(item => (
          <DataTable.Row key={item.id}>
            <DataTable.Cell><Text>{item.name}</Text></DataTable.Cell>
            <DataTable.Cell>{item.count}</DataTable.Cell>
          </DataTable.Row>
        ))}
      </DataTable.Body>
    </DataTable>
  );
}
```

### App Configuration

**app.config.json** defines app metadata and required scopes:

```json
{
  "environmentUrl": "https://******.apps.dynatrace.com",
  "app": {
    "id": "my.app",
    "version": "1.0.0",
    "name": "My App",
    "description": "App description",
    "scopes": [
      { "name": "storage:logs:read", "comment": "Read log data" },
      { "name": "state:user-app-states:read", "comment": "Read user settings" },
      { "name": "state:user-app-states:write", "comment": "Save user settings" }
    ]
  }
}
```

**Required Scopes**:
- `storage:logs:read` - Query log data
- `storage:spans:read` - Query distributed traces
- `storage:metrics:read` - Query metrics
- `storage:entities:read` - Read entity data
- `state:user-app-states:read/write/delete` - User settings persistence

### Development Workflow

```bash
# Start development server (watch mode with hot reload)
npm run start

# Build for production
npm run build

# Validate app configuration
npm run validate

# Deploy to Dynatrace environment
npm run deploy

# Run linter
npm run lint

# Run type check
npm run type-check
```

### Common Tasks

#### Adding a New Page

1. Create page component in `ui/app/pages/NewPage.tsx`
2. Add route in `ui/app/App.tsx`:
   ```tsx
   <Route path="/new-page" element={<NewPage />} />
   ```
3. Add navigation in header/menu
4. Export from `ui/app/pages/index.ts`

#### Adding a New DQL Query

1. Define query function in `ui/app/queries/dql-queries.ts`:
   ```typescript
   export const MY_QUERY = (filters: FilterOptions) => `
     fetch spans, from: ${filters.timeRange}
     | filter status == "ERROR"
     | limit 100
   `;
   ```
2. Use with `useDql` hook in component

#### Persisting User Data

1. Define TypeScript interface for data structure
2. Use `useUserAppState` hook for reading
3. Use `useSetUserAppState` hook for writing
4. Ensure scopes in `app.config.json` include `state:user-app-states:read/write`

### Security Best Practices

1. **No Secrets**: Never hardcode API tokens, credentials, or secrets
2. **Input Validation**: Validate and sanitize all user inputs
3. **DQL Injection**: Use parameterized queries, never concatenate user input directly
4. **XSS Prevention**: Use React's built-in escaping, avoid `dangerouslySetInnerHTML`
5. **ESLint Rules**: Follow security rules (no-eval, no-secrets, no-unsanitized)

### Troubleshooting

**Common Issues**:

1. **Import errors**: Ensure imports from subdirectories, not package root
2. **DQL timeout**: Increase `requestTimeoutMilliseconds` or optimize query
3. **Type errors**: Run `npm run type-check` and fix TypeScript issues
4. **Build failures**: Check ESLint output with `npm run lint`
5. **State not persisting**: Verify scopes in `app.config.json`
6. **No data in queries**: Check field names match the environment - use MCP validation (see below)

**Debug Tips**:
- Use browser DevTools console for client-side errors
- Check Network tab for API request failures
- Use `console.log` in components (remove before commit)
- Use React DevTools for component inspection

### Validating Queries with Dynatrace MCP

**CRITICAL**: Always validate DQL queries against a real Dynatrace environment when developing or debugging data issues. Field names and availability vary between environments.

#### Connecting to Demo Environment

```bash
# MCP servers are typically configured in VS Code settings
# Example: Dynatrace Demo MCP at guu84124.apps.dynatrace.com
```

#### Testing Query Field Availability

**Step 1**: Check if a field exists in spans:
```typescript
// Test query to check field availability
const testQuery = `
  fetch spans, from: now()-2h
  | filter span.kind == "server"
  | limit 5
  | fieldsAdd 
      hasClientIp = isNotNull(http.client_ip),
      hasSourceIP = isNotNull(request_attribute.SourceIP),
      hasClientIP = isNotNull(request_attribute.ClientIP)
`;
```

**Step 2**: Discover available fields with expand:
```typescript
// Expand ALL attributes to see what's available
const expandQuery = `
  fetch spans, from: now()-2h
  | filter span.kind == "server"
  | limit 1
  | expand attributes
`;
```

**Step 3**: Test your actual query:
```typescript
// Run your query with a small timeframe and limit
const actualQuery = `
  fetch spans, from: now()-1h
  | filter span.kind == "server"
  | filter isNotNull(request_attribute.SourceIP)
  | fieldsAdd sourceIP = request_attribute.SourceIP
  | limit 10
`;
```

#### Common Field Name Differences

**Source IP Fields**:
- ❌ `http.client_ip` - May not be populated in all environments
- ✅ `request_attribute.SourceIP` - Available in demo/production
- ✅ `request_attribute.ClientIP` - Alternative source IP field

**HTTP Fields**:
- ❌ `http.method` → ✅ `http.request.method`
- ❌ `http.status_code` → ✅ `http.response.status_code`
- ❌ `http.url` → ✅ `url.path` or `http.url`
- ❌ `http.route` → ✅ `url.path`

**Service Fields**:
- ❌ `service.name` → ✅ `endpoint.name` (for operation name)
- ✅ `dt.entity.service` - Always available for entity ID

**Error Detection**:
- ❌ `if(isNotNull(error.type) OR ...)` - Complex conditional
- ✅ `http.response.status_code >= 400` - Simple boolean

#### Example: Fixing "No Data" Issues

**Problem**: Query returns 0 results
```typescript
// ❌ WRONG - Field doesn't exist
fetch spans | filter isNotNull(http.client_ip)
```

**Solution**: Use MCP to find correct field
```typescript
// 1. Test with expand
fetch spans | limit 1 | expand attributes

// 2. Find: request_attribute.SourceIP = "128.178.164.212"

// 3. Update query
// ✅ CORRECT
fetch spans | filter isNotNull(request_attribute.SourceIP)
```

#### MCP Validation Workflow

1. **Connect** to Dynatrace demo/test environment via MCP
2. **Expand** a sample span to see ALL available fields
3. **Test** field existence with `isNotNull()` checks
4. **Update** your query with correct field names
5. **Verify** data returns before committing changes

**Tools Available**:
- `mcp_demo_dynatrac_execute_dql` - Execute DQL queries
- `mcp_demo_dynatrac_get_environment_info` - Check environment connection
- `mcp_demo_dynatrac_find_entity_by_name` - Find entity IDs for filtering

### Resources

- [Dynatrace Developer Portal](https://developer.dynatrace.com)
- [Strato Design System](https://developer.dynatrace.com/develop/strato-design-system)
- [DQL Reference](https://developer.dynatrace.com/develop/dql)
- [React Hooks SDK](https://developer.dynatrace.com/develop/sdks/react-hooks)
- [AppEngine Documentation](https://developer.dynatrace.com/develop/app-engine)

---

**Last Updated**: January 9, 2026
