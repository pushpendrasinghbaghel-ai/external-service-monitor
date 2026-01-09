import React, { useState } from 'react';
import { Page, TitleBar } from '@dynatrace/strato-components-preview/layouts';
import { Flex } from '@dynatrace/strato-components/layouts';
import { Heading, Text } from '@dynatrace/strato-components/typography';
import { ProgressCircle } from '@dynatrace/strato-components/content';
import { Button } from '@dynatrace/strato-components/buttons';
import { ExternalServiceTable } from '../components';
import { useAppSettings, useOutboundCalls } from '../hooks/useExternalServices';
import type { FilterOptions } from '../types';
import { useNavigate } from 'react-router-dom';
import { ArrowUpIcon, CallIcon, ClockIcon } from '@dynatrace/strato-icons';

export function OutboundCalls() {
  const navigate = useNavigate();
  const [settings] = useAppSettings();
  const [filters, setFilters] = useState<FilterOptions>({
    timeRange: '2h',
    direction: 'outbound',
    services: [],
    middleware: [],
    externalDomains: [],
  });

  const { data, loading, error } = useOutboundCalls(filters, settings);

  const totalRequests = data.reduce((sum, svc) => sum + svc.requestCount, 0);
  const avgLatency = data.length > 0 ? data.reduce((sum, svc) => sum + svc.avgLatency, 0) / data.length : 0;

  return (
    <Page>
      <TitleBar>
        <TitleBar.Prefix>
          <Button onClick={() => navigate('/')} variant="default">← Dashboard</Button>
        </TitleBar.Prefix>
        <TitleBar.Title>Outbound External Calls</TitleBar.Title>
        <TitleBar.Subtitle>Calls from internal services to external destinations</TitleBar.Subtitle>
      </TitleBar>
      
      <Page.Main>
        {error ? (
          <Flex flexDirection="column" gap={16} padding={32}>
            <Heading level={2}>Failed to load outbound calls</Heading>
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
                  <ArrowUpIcon />
                  <Text style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                    External Destinations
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
                  <ClockIcon />
                  <Text style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                    Avg Response Time
                  </Text>
                </Flex>
                <Text style={{ fontSize: '32px', fontWeight: 700, lineHeight: 1.2, fontFamily: 'var(--dt-font-family-code)' }}>
                  {avgLatency.toFixed(0)} ms
                </Text>
              </Flex>
            </Flex>

            <ExternalServiceTable data={data} loading={loading} />
          </Flex>
        )}
      </Page.Main>
    </Page>
  );
}
