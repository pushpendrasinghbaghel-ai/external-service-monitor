import React, { useState } from 'react';
import { Page, TitleBar } from '@dynatrace/strato-components-preview/layouts';
import { Flex } from '@dynatrace/strato-components/layouts';
import { Heading, Text } from '@dynatrace/strato-components/typography';
import { ProgressCircle } from '@dynatrace/strato-components/content';
import { Button } from '@dynatrace/strato-components/buttons';
import { useAppSettings, useDashboardStats, useOutboundCalls, useInboundCalls, useMiddlewareFlows } from '../hooks/useExternalServices';
import type { FilterOptions } from '../types';
import { useNavigate } from 'react-router-dom';
import { ArrowUpIcon, ArrowDownIcon, ComponentIcon, ClockIcon, WarningIcon } from '@dynatrace/strato-icons';

export function Dashboard() {
  const navigate = useNavigate();
  const [settings] = useAppSettings();
  const [filters, setFilters] = useState<FilterOptions>({
    timeRange: '2h',
    direction: 'all',
    services: [],
    middleware: [],
    externalDomains: [],
  });

  const { data: stats, loading: statsLoading, error: statsError } = useDashboardStats(filters);
  const { data: outbound } = useOutboundCalls(filters, settings);
  const { data: inbound } = useInboundCalls(filters, settings);
  const { data: middleware } = useMiddlewareFlows(filters, settings);

  const handleTimeRangeChange = (value: string) => {
    setFilters({ ...filters, timeRange: value });
  };

  if (statsError) {
    return (
      <Page>
        <TitleBar>
          <TitleBar.Title>External Service Monitor</TitleBar.Title>
          <TitleBar.Subtitle>Dashboard</TitleBar.Subtitle>
        </TitleBar>
        <Page.Main>
          <Flex flexDirection="column" gap={16} padding={32}>
            <Heading level={2}>Failed to load dashboard</Heading>
            <Text>{statsError.message}</Text>
          </Flex>
        </Page.Main>
      </Page>
    );
  }

  return (
    <Page>
      <TitleBar>
        <TitleBar.Title>External Service Monitor</TitleBar.Title>
        <TitleBar.Subtitle>Monitor external service calls crossing your data center boundaries</TitleBar.Subtitle>
        <TitleBar.Suffix>
          <Flex gap={8}>
            <Button onClick={() => navigate('/outbound')} variant="default">Outbound</Button>
            <Button onClick={() => navigate('/inbound')} variant="default">Inbound</Button>
            <Button onClick={() => navigate('/middleware')} variant="default">Middleware</Button>
            <Button onClick={() => navigate('/settings')} variant="default">Settings</Button>
          </Flex>
        </TitleBar.Suffix>
      </TitleBar>
      
      <Page.Main>
        {statsLoading ? (
          <Flex justifyContent="center" alignItems="center" padding={64}>
            <ProgressCircle />
          </Flex>
        ) : (
          <Flex flexDirection="column" gap={16} padding={32}>
            {/* Summary Cards */}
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
                  borderRadius: '3px',
                  cursor: 'pointer'
                }}
                onClick={() => navigate('/outbound')}
              >
                <Flex alignItems="center" gap={8}>
                  <ArrowUpIcon />
                  <Text style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                    Outbound Calls
                  </Text>
                </Flex>
                <Text style={{ fontSize: '32px', fontWeight: 700, lineHeight: 1.2, fontFamily: 'var(--dt-font-family-code)' }}>
                  {outbound.length}
                </Text>
                <Text style={{ fontSize: '12px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                  {stats.totalOutbound.toLocaleString()} total requests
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
                  borderRadius: '3px',
                  cursor: 'pointer'
                }}
                onClick={() => navigate('/inbound')}
              >
                <Flex alignItems="center" gap={8}>
                  <ArrowDownIcon />
                  <Text style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                    Inbound Calls
                  </Text>
                </Flex>
                <Text style={{ fontSize: '32px', fontWeight: 700, lineHeight: 1.2, fontFamily: 'var(--dt-font-family-code)' }}>
                  {inbound.length}
                </Text>
                <Text style={{ fontSize: '12px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                  {stats.totalInbound.toLocaleString()} total requests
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
                  borderRadius: '3px',
                  cursor: 'pointer'
                }}
                onClick={() => navigate('/middleware')}
              >
                <Flex alignItems="center" gap={8}>
                  <ComponentIcon />
                  <Text style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                    Middleware Components
                  </Text>
                </Flex>
                <Text style={{ fontSize: '32px', fontWeight: 700, lineHeight: 1.2, fontFamily: 'var(--dt-font-family-code)' }}>
                  {middleware.length}
                </Text>
                <Text style={{ fontSize: '12px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                  Active components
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
                  {stats.avgResponseTime.toFixed(0)} ms
                </Text>
                <Text style={{ fontSize: '12px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                  Across all calls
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
                  <WarningIcon />
                  <Text style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                    Error Rate
                  </Text>
                </Flex>
                <Text style={{ 
                  fontSize: '32px', 
                  fontWeight: 700, 
                  lineHeight: 1.2,
                  fontFamily: 'var(--dt-font-family-code)',
                  color: stats.errorRate > 5 ? 'var(--dt-colors-text-critical-default)' : 'inherit'
                }}>
                  {stats.errorRate.toFixed(2)}%
                </Text>
                <Text style={{ fontSize: '12px', color: 'var(--dt-colors-text-neutral-subdued)' }}>
                  Overall failure rate
                </Text>
              </Flex>
            </Flex>

            {/* Top Services */}
            <Flex flexDirection="column" gap={12} padding={16} style={{ 
              background: 'var(--dt-colors-background-surface-default)', 
              border: '1px solid var(--dt-colors-border-neutral-default)',
              borderRadius: '3px' 
            }}>
              <Heading level={3} style={{ fontSize: '16px', fontWeight: 600 }}>Top Internal Services (by external calls)</Heading>
              {stats.topInternalServices.length > 0 ? (
                <Flex flexDirection="column" gap={4}>
                  {stats.topInternalServices.slice(0, 10).map((svc, idx) => (
                    <Flex key={idx} justifyContent="space-between" alignItems="center" padding={12} style={{
                      borderRadius: '3px',
                      background: idx % 2 === 0 ? 'var(--dt-colors-background-surface-subtle)' : 'transparent'
                    }}>
                      <Text style={{ fontWeight: 500, fontSize: '14px' }}>{svc.service}</Text>
                      <Flex gap={24} alignItems="center">
                        <Text style={{ fontSize: '14px', fontFamily: 'var(--dt-font-family-code)' }}>{svc.count.toLocaleString()} requests</Text>
                        <Text style={{ fontSize: '14px', fontFamily: 'var(--dt-font-family-code)', color: svc.errorRate > 5 ? 'var(--dt-colors-text-critical-default)' : 'inherit' }}>
                          {svc.errorRate.toFixed(2)}% errors
                        </Text>
                      </Flex>
                    </Flex>
                  ))}
                </Flex>
              ) : (
                <Text style={{ color: 'var(--dt-colors-text-neutral-subdued)', fontSize: '14px' }}>No data available</Text>
              )}
            </Flex>
          </Flex>
        )}
      </Page.Main>
    </Page>
  );
}
