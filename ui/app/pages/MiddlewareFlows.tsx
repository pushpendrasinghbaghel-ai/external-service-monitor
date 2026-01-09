import React, { useState } from 'react';
import { Page, TitleBar } from '@dynatrace/strato-components-preview/layouts';
import { Heading, Text } from '@dynatrace/strato-components/typography';
import { Flex } from '@dynatrace/strato-components/layouts';
import { ProgressCircle } from '@dynatrace/strato-components/content';
import { Button } from '@dynatrace/strato-components/buttons';
import { DataTable } from '@dynatrace/strato-components-preview/tables';
import { useAppSettings, useMiddlewareFlows } from '../hooks/useExternalServices';
import type { FilterOptions, MiddlewareFlow } from '../types';
import { useNavigate } from 'react-router-dom';
import { ComponentIcon, CallIcon } from '@dynatrace/strato-icons';

export function MiddlewareFlows() {
  const navigate = useNavigate();
  const [settings] = useAppSettings();
  const [filters, setFilters] = useState<FilterOptions>({
    timeRange: '2h',
    direction: 'all',
    services: [],
    middleware: [],
    externalDomains: [],
  });

  const { data, loading, error } = useMiddlewareFlows(filters, settings);

  const columns = React.useMemo(() => [
    {
      header: 'Middleware',
      accessor: 'middlewareName',
      id: 'middlewareName',
    },
    {
      header: 'Type',
      accessor: 'middlewareType',
      id: 'middlewareType',
    },
    {
      header: 'Upstream Service',
      accessor: 'upstreamService',
      id: 'upstreamService',
    },
    {
      header: 'Downstream Service',
      accessor: 'downstreamService',
      id: 'downstreamService',
    },
    {
      header: 'Requests',
      accessor: 'requestCount',
      id: 'requestCount',
      columnType: 'number' as const,
    },
    {
      header: 'Avg Latency',
      accessor: 'avgLatency',
      id: 'avgLatency',
      columnType: 'number' as const,
      cell: ({ value }: any) => <Text>{`${Number(value).toFixed(2)} ms`}</Text>,
    },
    {
      header: 'Error Rate',
      accessor: 'errorRate',
      id: 'errorRate',
      columnType: 'number' as const,
      cell: ({ value }: any) => {
        const rate = Number(value);
        return (
          <Text style={{ color: rate > 5 ? 'var(--dt-colors-text-critical-default)' : 'inherit' }}>
            {rate.toFixed(2)}%
          </Text>
        );
      },
    },
  ], []);

  const totalRequests = data.reduce((sum, flow) => sum + flow.requestCount, 0);

  return (
    <Page>
      <TitleBar>
        <TitleBar.Prefix>
          <Button onClick={() => navigate('/')} variant="default">← Dashboard</Button>
        </TitleBar.Prefix>
        <TitleBar.Title>Middleware Flows</TitleBar.Title>
        <TitleBar.Subtitle>Monitor middleware components and their traffic patterns</TitleBar.Subtitle>
      </TitleBar>
      
      <Page.Main>
        {error ? (
          <Flex flexDirection="column" gap={16} padding={32}>
            <Heading level={2}>Failed to load middleware flows</Heading>
            <Text>{error.message}</Text>
          </Flex>
        ) : loading ? (
          <Flex justifyContent="center" alignItems="center" padding={64}>
            <ProgressCircle />
          </Flex>
        ) : (
          <Flex flexDirection="column" gap={16} padding={32}>
            <Flex flexDirection="row" gap={16} flexWrap="wrap">
              <Flex 
                flexDirection="column" 
                gap={8} 
                padding={16} 
                style={{ 
                  flex: '1 1 200px', 
                  minWidth: '200px',
                  background: 'var(--dt-colors-background-surface-default)',
                  border: '1px solid var(--dt-colors-border-neutral-default)',
                  borderRadius: '3px'
                }}
              >
                <Flex alignItems="center" gap={8}>
                  <ComponentIcon />
                  <Text style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                    Middleware Components
                  </Text>
                </Flex>
                <Text style={{ fontSize: '32px', fontWeight: 700, lineHeight: 1.2, fontFamily: 'var(--dt-font-family-code)' }}>
                  {data.length}
                </Text>
              </Flex>

              <Flex 
                flexDirection="column" 
                gap={8} 
                padding={16} 
                style={{ 
                  flex: '1 1 200px', 
                  minWidth: '200px',
                  background: 'var(--dt-colors-background-surface-default)',
                  border: '1px solid var(--dt-colors-border-neutral-default)',
                  borderRadius: '3px'
                }}
              >
                <Flex alignItems="center" gap={8}>
                  <CallIcon />
                  <Text style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                    Total Requests
                  </Text>
                </Flex>
                <Text style={{ fontSize: '32px', fontWeight: 700, lineHeight: 1.2, fontFamily: 'var(--dt-font-family-code)' }}>
                  {totalRequests.toLocaleString()}
                </Text>
              </Flex>
            </Flex>

            <DataTable data={data} columns={columns}>
              <DataTable.Pagination defaultPageSize={25} />
            </DataTable>
          </Flex>
        )}
      </Page.Main>
    </Page>
  );
}

