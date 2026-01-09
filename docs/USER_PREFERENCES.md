# User Preferences & State Management

This app leverages the Dynatrace SDK to provide a seamless user experience with proper preference management.

## User Preferences SDK (@dynatrace-sdk/user-preferences)

The app respects Dynatrace platform user preferences:

### Available Preferences

- **Timezone** - `getTimezone()` - User's preferred timezone for displaying timestamps
- **Language** - `getLanguage()` - User's preferred language
- **Regional Format** - `getRegionalFormat()` - User's regional format for numbers/dates
- **Theme** - `getTheme()` - User's preferred theme (light/dark)

### Usage in App

Currently used for:
- Timezone awareness in DQL queries (planned)
- Respecting user's display preferences for timestamps

## Client State SDK (@dynatrace-sdk/client-state)

The app uses Dynatrace Client State Service to persist user-specific settings across sessions.

### User App State (Per-User Storage)

Settings stored per user using `stateClient.setUserAppState()`:

```typescript
{
  key: 'settings',
  value: {
    internalIpRanges: ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'],
    internalDomains: ['*.internal.*', '*.local', 'localhost'],
    middlewarePatterns: [
      { id: '1', name: 'DataPower Gateway', serviceNamePattern: '*datapower*', type: 'API Gateway' },
      { id: '2', name: 'API Gateway', serviceNamePattern: '*gateway*', type: 'API Gateway' },
      { id: '3', name: 'ESB', serviceNamePattern: '*esb*', type: 'ESB' }
    ],
    excludedDomains: []
  }
}
```

### Benefits

1. **Per-User Persistence** - Each user has their own settings
2. **Cross-Session** - Settings persist across browser sessions
3. **Cross-Device** - Settings follow the user across devices
4. **No localStorage** - More reliable than browser localStorage
5. **Secure** - Stored server-side in Dynatrace platform

### Required Scopes

```json
{
  "scopes": [
    { "name": "state:user-app-states:read", "comment": "Read user-specific app settings" },
    { "name": "state:user-app-states:write", "comment": "Write user-specific app settings" },
    { "name": "state:user-app-states:delete", "comment": "Delete user-specific app settings" }
  ]
}
```

## Implementation

### Settings Hook

The `useAppSettings()` hook in `ui/app/hooks/useExternalServices.ts`:

```typescript
export function useAppSettings(): [AppSettings, (settings: AppSettings) => void, boolean] {
  // Load settings from Dynatrace User App State
  useEffect(() => {
    const loadSettings = async () => {
      const state = await stateClient.getUserAppState({ key: 'settings' });
      if (state.value) {
        setSettingsState(JSON.parse(state.value));
      }
    };
    loadSettings();
  }, []);

  // Save settings to Dynatrace User App State
  const setSettings = useCallback(async (newSettings: AppSettings) => {
    await stateClient.setUserAppState({
      key: 'settings',
      body: { value: JSON.stringify(newSettings) }
    });
  }, []);

  return [settings, setSettings, loading];
}
```

### Settings Page

The Settings page (`ui/app/pages/Settings.tsx`) uses:
- Loading state while fetching preferences
- Toast notifications for save feedback
- Disabled buttons during save operations
- Async save/reset operations

## Future Enhancements

Potential features using User Preferences:

1. **Timezone-aware timestamps** - Format all timestamps using user's timezone
2. **Language localization** - Support multiple languages based on user preference
3. **Regional number formatting** - Format numbers according to user's region
4. **Theme-aware visualizations** - Adapt chart colors to light/dark theme
5. **Per-user filter preferences** - Remember user's last-used filters
6. **Column visibility preferences** - Remember which table columns to show/hide
7. **Page size preferences** - Remember user's preferred page size for tables

## References

- [User Preferences SDK Documentation](https://developer.dynatrace.com/develop/sdks/user-preferences)
- [Client State SDK Documentation](https://developer.dynatrace.com/develop/sdks/client-state/)
- [State Service Limitations](https://dt-url.net/platform-services-state-service/#limitations)
