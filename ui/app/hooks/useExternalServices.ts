// Custom hooks for fetching external service data

import { useState, useEffect, useCallback, useMemo } from 'react';
import { queryExecutionClient } from '@dynatrace-sdk/client-query';
import { stateClient } from '@dynatrace-sdk/client-state';
import { getTimezone } from '@dynatrace-sdk/user-preferences';
import type { 
  ExternalService, 
  MiddlewareFlow, 
  DashboardStats, 
  FilterOptions, 
  UseQueryResult,
  AppSettings 
} from '../types';
import { 
  OUTBOUND_EXTERNAL_QUERY, 
  INBOUND_EXTERNAL_QUERY, 
  MIDDLEWARE_FLOW_QUERY,
  DASHBOARD_STATS_QUERY,
  SERVICE_NAMES_QUERY 
} from '../queries/dql-queries';

/**
 * Hook to fetch app settings from Dynatrace User App State
 * Uses @dynatrace-sdk/client-state for persistent server-side storage per user
 */
export function useAppSettings(): [AppSettings, (settings: AppSettings) => void, boolean] {
  const SETTINGS_VERSION = 2; // Increment when defaults change
  
  const defaultSettings: AppSettings = {
    // Expand 172.16.0.0/12 into individual /16 ranges for proper filtering
    // /12 covers 172.16.x.x through 172.31.x.x (16 /16 networks)
    internalIpRanges: [
      '10.0.0.0/8',          // 10.x.x.x
      '172.16.0.0/16',       // 172.16.x.x
      '172.17.0.0/16',       // 172.17.x.x
      '172.18.0.0/16',       // 172.18.x.x
      '172.19.0.0/16',       // 172.19.x.x
      '172.20.0.0/16',       // 172.20.x.x
      '172.21.0.0/16',       // 172.21.x.x
      '172.22.0.0/16',       // 172.22.x.x
      '172.23.0.0/16',       // 172.23.x.x
      '172.24.0.0/16',       // 172.24.x.x
      '172.25.0.0/16',       // 172.25.x.x
      '172.26.0.0/16',       // 172.26.x.x
      '172.27.0.0/16',       // 172.27.x.x
      '172.28.0.0/16',       // 172.28.x.x
      '172.29.0.0/16',       // 172.29.x.x
      '172.30.0.0/16',       // 172.30.x.x
      '172.31.0.0/16',       // 172.31.x.x
      '192.168.0.0/16',      // 192.168.x.x
      '127.0.0.1/32'         // localhost
    ],
    internalDomains: ['*.internal.*', '*.local', 'localhost'],
    middlewarePatterns: [
      { id: '1', name: 'DataPower Gateway', serviceNamePattern: '*datapower*', type: 'API Gateway' },
      { id: '2', name: 'API Gateway', serviceNamePattern: '*gateway*', type: 'API Gateway' },
      { id: '3', name: 'ESB', serviceNamePattern: '*esb*', type: 'ESB' },
    ],
    excludedDomains: [],
  };

  const [settings, setSettingsState] = useState<AppSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  // Load settings from Dynatrace User App State on mount
  useEffect(() => {
    let cancelled = false;
    
    const loadSettings = async () => {
      try {
        const state = await stateClient.getUserAppState({ key: 'settings' });
        const versionState = await stateClient.getUserAppState({ key: 'settingsVersion' }).catch(() => ({ value: '1' }));
        const savedVersion = parseInt(versionState.value || '1', 10);
        
        if (!cancelled) {
          // If version mismatch, use new defaults and update version
          if (savedVersion < SETTINGS_VERSION) {
            console.log('[ESM] Settings version outdated, applying new defaults');
            setSettingsState(defaultSettings);
            await stateClient.setUserAppState({
              key: 'settingsVersion',
              body: { value: String(SETTINGS_VERSION) }
            });
            await stateClient.setUserAppState({
              key: 'settings',
              body: { value: JSON.stringify(defaultSettings) }
            });
          } else if (state.value) {
            // Use saved settings
            setSettingsState(JSON.parse(state.value));
          }
        }
      } catch (error: any) {
        // If state doesn't exist (404), use defaults
        if (error?.code !== 404) {
          console.error('Failed to load settings:', error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadSettings();
    return () => { cancelled = true; };
  }, []);

  const setSettings = useCallback(async (newSettings: AppSettings) => {
    setSettingsState(newSettings);
    try {
      await stateClient.setUserAppState({
        key: 'settings',
        body: {
          value: JSON.stringify(newSettings)
        }
      });
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }, []);

  return [settings, setSettings, loading];
}

/**
 * Hook to fetch outbound external service calls
 */
export function useOutboundCalls(filters: FilterOptions, settings: AppSettings): UseQueryResult<ExternalService[]> {
  const [data, setData] = useState<ExternalService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const query = useMemo(() => 
    OUTBOUND_EXTERNAL_QUERY(filters, settings.internalDomains),
    [filters, settings.internalDomains]
  );

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await queryExecutionClient.queryExecute({
        body: {
          query,
          requestTimeoutMilliseconds: 60000,
          fetchTimeoutSeconds: 60
        }
      });

      const records = response.result?.records || [];
      
      // Fetch service names
      const entityIds = [...new Set(records.map((r: any) => r['dt.entity.service']).filter(Boolean))];
      const serviceNamesMap = new Map<string, string>();
      
      if (entityIds.length > 0) {
        try {
          const namesQuery = SERVICE_NAMES_QUERY(entityIds);
          const namesResponse = await queryExecutionClient.queryExecute({
            body: { query: namesQuery, requestTimeoutMilliseconds: 30000 }
          });
          (namesResponse.result?.records || []).forEach((rec: any) => {
            if (rec.id && rec['entity.name']) {
              serviceNamesMap.set(rec.id, rec['entity.name']);
            }
          });
        } catch (e) {
          console.warn('[ESM] Could not fetch service names:', e);
        }
      }

      // Transform to ExternalService[]
      const services: ExternalService[] = records.map((record: any, index: number) => {
        const entityId = record['dt.entity.service'] || 'unknown';
        const serviceName = serviceNamesMap.get(entityId) || entityId;
        
        return {
          id: `out-${index}`,
          serviceName,
          externalDomain: record.destination || 'Unknown',
          direction: 'outbound',
          requestCount: Number(record.requestCount || 0),
          avgLatency: Number(record.avgDuration || 0) / 1_000_000, // ns to ms
          errorRate: Number(record.errorRate || 0),
          errorCount: Number(record.errorCount || 0),
          throughput: Number(record.totalBytes || 0),
          lastSeen: record.sampleTimestamp || new Date().toISOString(),
          method: record.method,
          statusCode: record.statusCode,
          entityId,
          traceId: record.sampleTraceId,
        };
      });

      setData(services);
    } catch (err) {
      console.error('[ESM] Outbound calls query failed:', err);
      setError(err instanceof Error ? err : new Error('Query failed'));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

/**
 * Hook to fetch inbound external service calls
 */
export function useInboundCalls(filters: FilterOptions, settings: AppSettings): UseQueryResult<ExternalService[]> {
  const [data, setData] = useState<ExternalService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const query = useMemo(() => 
    INBOUND_EXTERNAL_QUERY(filters, settings.internalIpRanges),
    [filters, settings.internalIpRanges]
  );

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('[ESM] Executing inbound query:', query);
      const response = await queryExecutionClient.queryExecute({
        body: {
          query,
          requestTimeoutMilliseconds: 60000,
          fetchTimeoutSeconds: 60
        }
      });

      const records = response.result?.records || [];
      console.log('[ESM] Inbound query returned', records.length, 'records');
      
      // Fetch service names
      const entityIds = [...new Set(records.map((r: any) => r['dt.entity.service']).filter(Boolean))];
      const serviceNamesMap = new Map<string, string>();
      
      if (entityIds.length > 0) {
        try {
          const namesQuery = SERVICE_NAMES_QUERY(entityIds);
          const namesResponse = await queryExecutionClient.queryExecute({
            body: { query: namesQuery, requestTimeoutMilliseconds: 30000 }
          });
          (namesResponse.result?.records || []).forEach((rec: any) => {
            if (rec.id && rec['entity.name']) {
              serviceNamesMap.set(rec.id, rec['entity.name']);
            }
          });
        } catch (e) {
          console.warn('[ESM] Could not fetch service names:', e);
        }
      }

      // Transform to ExternalService[]
      const services: ExternalService[] = records.map((record: any, index: number) => {
        const entityId = record['dt.entity.service'] || 'unknown';
        const serviceName = serviceNamesMap.get(entityId) || record.serviceName || entityId;
        
        return {
          id: `in-${index}`,
          serviceName,
          externalDomain: record.sourceIP || 'Unknown',
          direction: 'inbound',
          requestCount: Number(record.requestCount || 0),
          avgLatency: Number(record.avgDuration || 0), // Already in milliseconds from DQL
          errorRate: Number(record.errorRate || 0),
          errorCount: Number(record.errorCount || 0),
          throughput: 0, // Not available in inbound query
          lastSeen: record.sampleTimestamp || new Date().toISOString(),
          method: record.method,
          statusCode: Number(record.statusCode || 0),
          entityId,
          traceId: record.sampleTraceId,
        };
      });

      console.log('[ESM] Transformed inbound data:', services.length, 'services');
      setData(services);
    } catch (err) {
      console.error('[ESM] Inbound calls query failed:', err);
      setError(err instanceof Error ? err : new Error('Query failed'));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

/**
 * Hook to fetch middleware flows
 */
export function useMiddlewareFlows(filters: FilterOptions, settings: AppSettings): UseQueryResult<MiddlewareFlow[]> {
  const [data, setData] = useState<MiddlewareFlow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const middlewarePatterns = settings.middlewarePatterns.map(p => p.serviceNamePattern);
  const query = useMemo(() => 
    MIDDLEWARE_FLOW_QUERY(filters, middlewarePatterns),
    [filters, middlewarePatterns]
  );

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await queryExecutionClient.queryExecute({
        body: {
          query,
          requestTimeoutMilliseconds: 60000,
          fetchTimeoutSeconds: 60
        }
      });

      const records = response.result?.records || [];
      
      // Fetch service names
      const entityIds = [...new Set(records.map((r: any) => r.middlewareService).filter(Boolean))];
      const serviceNamesMap = new Map<string, string>();
      
      if (entityIds.length > 0) {
        try {
          const namesQuery = SERVICE_NAMES_QUERY(entityIds);
          const namesResponse = await queryExecutionClient.queryExecute({
            body: { query: namesQuery, requestTimeoutMilliseconds: 30000 }
          });
          (namesResponse.result?.records || []).forEach((rec: any) => {
            if (rec.id && rec['entity.name']) {
              serviceNamesMap.set(rec.id, rec['entity.name']);
            }
          });
        } catch (e) {
          console.warn('[ESM] Could not fetch service names:', e);
        }
      }

      // Transform to MiddlewareFlow[]
      const flows: MiddlewareFlow[] = records.map((record: any, index: number) => {
        const entityId = record.middlewareService || 'unknown';
        const middlewareName = serviceNamesMap.get(entityId) || entityId;
        
        // Determine middleware type from settings or name
        let middlewareType: MiddlewareFlow['middlewareType'] = 'Other';
        const matchedPattern = settings.middlewarePatterns.find(p => 
          entityId.toLowerCase().includes(p.serviceNamePattern.replace('*', '').toLowerCase())
        );
        if (matchedPattern) {
          middlewareType = matchedPattern.type;
        }
        
        return {
          id: `mid-${index}`,
          middlewareName,
          middlewareType,
          upstreamService: record.upstreamService || 'Unknown',
          downstreamService: record.downstreamService || 'Unknown',
          requestCount: Number(record.requestCount || 0),
          avgLatency: Number(record.avgDuration || 0) / 1_000_000,
          latencyAdded: 0, // TODO: Calculate from parent/child latencies
          errorRate: Number(record.errorRate || 0),
          entityId,
        };
      });

      setData(flows);
    } catch (err) {
      console.error('[ESM] Middleware flows query failed:', err);
      setError(err instanceof Error ? err : new Error('Query failed'));
    } finally {
      setLoading(false);
    }
  }, [query, settings.middlewarePatterns]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

/**
 * Hook to fetch dashboard statistics
 */
export function useDashboardStats(filters: FilterOptions): UseQueryResult<DashboardStats> {
  const [data, setData] = useState<DashboardStats>({
    totalOutbound: 0,
    totalInbound: 0,
    totalMiddleware: 0,
    avgResponseTime: 0,
    errorRate: 0,
    topExternalServices: [],
    topInternalServices: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const query = useMemo(() => DASHBOARD_STATS_QUERY(filters), [filters]);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await queryExecutionClient.queryExecute({
        body: {
          query,
          requestTimeoutMilliseconds: 60000,
          fetchTimeoutSeconds: 60
        }
      });

      const records = response.result?.records || [];
      
      // Aggregate statistics
      let totalOut = 0, totalIn = 0;
      let totalDuration = 0, totalErrors = 0, totalRequests = 0;
      
      records.forEach((rec: any) => {
        totalOut += Number(rec.outboundCount || 0);
        totalIn += Number(rec.inboundCount || 0);
        totalDuration += Number(rec.avgDuration || 0) * Number(rec.totalRequests || 0);
        totalErrors += Number(rec.errorCount || 0);
        totalRequests += Number(rec.totalRequests || 0);
      });

      const stats: DashboardStats = {
        totalOutbound: totalOut,
        totalInbound: totalIn,
        totalMiddleware: 0, // Will be updated by middleware query
        avgResponseTime: totalRequests > 0 ? (totalDuration / totalRequests) / 1_000_000 : 0,
        errorRate: totalRequests > 0 ? (totalErrors * 100) / totalRequests : 0,
        topExternalServices: [],
        topInternalServices: records.slice(0, 5).map((rec: any) => ({
          service: rec['dt.entity.service'] || 'Unknown',
          count: Number(rec.totalRequests || 0),
          errorRate: Number(rec.errorRate || 0),
        })),
      };

      setData(stats);
    } catch (err) {
      console.error('[ESM] Dashboard stats query failed:', err);
      setError(err instanceof Error ? err : new Error('Query failed'));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}
