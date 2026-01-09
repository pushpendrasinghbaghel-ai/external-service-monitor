# External Service Monitor

A Dynatrace AppEngine application for tracking and analyzing external service interactions, including outbound/inbound calls and middleware component detection.

## Features

- **Outbound External Calls**: Monitor HTTP/HTTPS calls from internal services to external domains
- **Inbound External Calls**: Track incoming traffic from external IPs to internal services  
- **Middleware Detection**: Identify API gateways, ESBs, and middleware components in your architecture
- **Dashboard**: Real-time metrics and statistics for external service interactions
- **User Settings**: Configurable IP ranges, domain patterns, and middleware detection rules

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Dynatrace environment with AppEngine enabled
- Access to Dynatrace Developer account

### Installation

```bash
# Install dependencies
npm install

# Configure your environment
# Edit app.config.json and set your environmentUrl
```

### Development

```bash
# Start development server with hot reload
npm run start
```

The app will open automatically in your browser at `http://localhost:3000`. Changes to files in the `ui/` directory will trigger automatic reloads.

### Building

```bash
# Build for production
npm run build

# Validate app configuration
npm run validate

# Check for TypeScript errors
npm run type-check

# Run linter
npm run lint
```

### Deployment

```bash
# Deploy to Dynatrace environment (specified in app.config.json)
npm run deploy

# Uninstall from environment
npm run uninstall
```

## Project Structure

```
external-service-monitor/
├── ui/                          # Frontend application
│   ├── main.tsx                # App entry point
│   └── app/
│       ├── App.tsx             # Main app component with routing
│       ├── pages/              # Page components
│       │   ├── Dashboard.tsx   # Overview dashboard
│       │   ├── OutboundCalls.tsx
│       │   ├── InboundCalls.tsx
│       │   ├── MiddlewareFlows.tsx
│       │   ├── Settings.tsx    # User configuration
│       │   └── Data.tsx        # DQL query explorer
│       ├── components/         # Reusable UI components
│       │   ├── Header.tsx
│       │   ├── FilterBar.tsx
│       │   ├── Card.tsx
│       │   └── ExternalServiceTable.tsx
│       ├── hooks/              # Custom React hooks
│       │   └── useExternalServices.ts
│       ├── queries/            # DQL query definitions
│       │   └── dql-queries.ts
│       └── types/              # TypeScript type definitions
│           └── index.ts
├── docs/                       # Documentation
│   ├── CONCEPT.md             # Architecture and concepts
│   ├── TEST_CASES.md          # Test scenarios
│   ├── USER_PREFERENCES.md    # SDK usage guide
│   └── IMPLEMENTATION_SUMMARY.md
├── AGENTS.md                   # AI agent development guide
├── app.config.json            # App configuration and scopes
├── package.json               # Dependencies
├── tsconfig.json              # TypeScript configuration
└── eslint.config.mjs          # ESLint rules (security, imports)
```

## Available Scripts

### `npm run start`

Runs the app in development mode with hot reload. Opens browser automatically at `http://localhost:3000`.

### `npm run build`

Builds the app for production to the `dist/` folder. Optimizes build for best performance.

### `npm run deploy`

Builds and deploys the app to the Dynatrace environment specified in `app.config.json`.

### `npm run uninstall`

Uninstalls the app from the Dynatrace environment specified in `app.config.json`.

### `npm run validate`

Validates the app configuration file (`app.config.json`).

### `npm run type-check`

Runs TypeScript type checking without building.

### `npm run lint`

Runs ESLint to check code quality and security rules.

### `npm run generate:function`

Generates a new serverless function in the `api/` folder.

### `npm run update`

Updates `@dynatrace-scoped` packages to the latest version and applies migrations.

### `npm run info`

Outputs CLI and environment information for troubleshooting.

### `npm run help`

Outputs help for the Dynatrace App Toolkit CLI.

## Configuration

### app.config.json

The app requires the following scopes to function:

```json
{
  "scopes": [
    { "name": "storage:logs:read", "comment": "Read log data" },
    { "name": "storage:spans:read", "comment": "Query distributed traces" },
    { "name": "storage:metrics:read", "comment": "Query metrics" },
    { "name": "storage:entities:read", "comment": "Read entity data" },
    { "name": "state:user-app-states:read", "comment": "Read user settings" },
    { "name": "state:user-app-states:write", "comment": "Save user settings" },
    { "name": "state:user-app-states:delete", "comment": "Delete user settings" }
  ]
}
```

### User Settings

Configure the app behavior in the Settings page:

- **Internal IP Ranges**: Define internal network CIDR ranges (e.g., `10.0.0.0/8`)
- **Internal Domains**: Domain patterns for internal services (e.g., `*.internal.*`)
- **Middleware Patterns**: Service name patterns to identify middleware components
- **Excluded Domains**: Domains to exclude from external service detection

## Development Guidelines

### Component Structure

Follow the Strato Design System patterns:

```tsx
import { Page, TitleBar } from '@dynatrace/strato-components-preview/layouts';
import { Heading } from '@dynatrace/strato-components/typography';
import { Button } from '@dynatrace/strato-components/buttons';

export function MyPage() {
  return (
    <Page>
      <TitleBar>
        <Heading>My Page</Heading>
      </TitleBar>
      <Page.Main>
        {/* Content */}
      </Page.Main>
    </Page>
  );
}
```

### DQL Queries

Store DQL queries in `ui/app/queries/dql-queries.ts`:

```typescript
export const MY_QUERY = (filters: FilterOptions) => `
  fetch spans, from: ${filters.timeRange}
  | filter span.kind == "client"
  | summarize count() by { destination }
  | limit 100
`;
```

### React Hooks

Use Dynatrace React Hooks SDK for data fetching and state management:

```typescript
import { useDql, useUserAppState, useSetUserAppState } from '@dynatrace-sdk/react-hooks';

// Query data
const { data, isLoading, error } = useDql({ 
  body: { query: 'fetch logs | limit 10' } 
});

// Persist user settings
const [settings] = useUserAppState('settings', defaultSettings);
const setSettings = useSetUserAppState('settings');
```

### Import Rules

**CRITICAL**: Always import from subdirectories, never from package root:

```typescript
// ❌ WRONG
import { Button, Text } from '@dynatrace/strato-components';

// ✅ CORRECT
import { Button } from '@dynatrace/strato-components/buttons';
import { Text } from '@dynatrace/strato-components/typography';
```

## Troubleshooting

### Build Errors

- **Import errors**: Ensure all Strato imports are from subdirectories
- **Type errors**: Run `npm run type-check` to identify TypeScript issues
- **ESLint errors**: Run `npm run lint` to see code quality issues

### Runtime Issues

- Check browser DevTools console for client-side errors
- Verify scopes in `app.config.json` match required permissions
- Ensure `environmentUrl` is correctly set for your Dynatrace tenant

### DQL Queries

- Test queries in Dynatrace Notebooks before adding to app
- Add appropriate timeouts: `requestTimeoutMilliseconds: 60000`
- Use `| limit` to prevent excessive data retrieval

## Documentation

- [AGENTS.md](./AGENTS.md) - Comprehensive AI agent development guide
- [docs/CONCEPT.md](./docs/CONCEPT.md) - Architecture and design concepts
- [docs/TEST_CASES.md](./docs/TEST_CASES.md) - Test scenarios and validation
- [docs/USER_PREFERENCES.md](./docs/USER_PREFERENCES.md) - SDK usage patterns
- [Dynatrace Developer Portal](https://developer.dynatrace.com)
- [Strato Design System](https://developer.dynatrace.com/develop/strato-design-system)
- [DQL Reference](https://developer.dynatrace.com/develop/dql)

## Learn More

- [Dynatrace AppEngine](https://dt-url.net/app-engine) - Platform overview
- [Dynatrace Developer](https://dt-url.net/developers) - Complete documentation
- [React Documentation](https://reactjs.org/) - React framework
- [TypeScript](https://www.typescriptlang.org/) - TypeScript language

## License

Copyright © 2026 Dynatrace LLC. All rights reserved.

