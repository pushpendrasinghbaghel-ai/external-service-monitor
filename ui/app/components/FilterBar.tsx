import React, { useMemo } from 'react';
import { Flex } from '@dynatrace/strato-components/layouts';
import { Text } from '@dynatrace/strato-components/typography';
import { Select } from '@dynatrace/strato-components-preview/forms';
import type { FilterOptions } from '../types';

interface FilterBarProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  availableServices?: string[];
  availableMiddleware?: string[];
}

const timeRangeOptions = [
  { id: '1h', label: 'Last hour' },
  { id: '6h', label: 'Last 6 hours' },
  { id: '24h', label: 'Last 24 hours' },
  { id: '7d', label: 'Last 7 days' },
];

const directionOptions = [
  { id: 'all', label: 'All directions' },
  { id: 'outbound', label: 'Outbound only' },
  { id: 'inbound', label: 'Inbound only' },
];

export function FilterBar({ filters, onFiltersChange, availableServices = [], availableMiddleware = [] }: FilterBarProps) {
  const serviceOptions = useMemo(() => 
    availableServices.map(s => ({ id: s, label: s })),
    [availableServices]
  );

  const middlewareOptions = useMemo(() => 
    availableMiddleware.map(m => ({ id: m, label: m })),
    [availableMiddleware]
  );

  return (
    <Flex flexDirection="row" gap={16} alignItems="center" padding={16} style={{ borderBottom: '1px solid var(--dt-color-border-subtle)' }}>
      <Select
        name="timeRange"
        value={filters.timeRange}
        onChange={(value) => onFiltersChange({ ...filters, timeRange: value as string })}
      >
        <Select.Trigger style={{ minWidth: 180 }} />
        <Select.Content>
          {timeRangeOptions.map(opt => (
            <Select.Option key={opt.id} value={opt.id}>{opt.label}</Select.Option>
          ))}
        </Select.Content>
      </Select>

      <Select
        name="direction"
        value={filters.direction}
        onChange={(value) => onFiltersChange({ ...filters, direction: value as 'all' | 'outbound' | 'inbound' })}
      >
        <Select.Trigger style={{ minWidth: 150 }} />
        <Select.Content>
          {directionOptions.map(opt => (
            <Select.Option key={opt.id} value={opt.id}>{opt.label}</Select.Option>
          ))}
        </Select.Content>
      </Select>

      {serviceOptions.length > 0 && (
        <Select
          name="services"
          value={filters.services}
          onChange={(value) => onFiltersChange({ ...filters, services: Array.isArray(value) ? value as string[] : [value as string] })}
          multiple
        >
          <Select.Trigger style={{ minWidth: 200 }}>
            {filters.services.length > 0 ? `${filters.services.length} service(s)` : 'All services'}
          </Select.Trigger>
          <Select.Content>
            {serviceOptions.map(opt => (
              <Select.Option key={opt.id} value={opt.id}>{opt.label}</Select.Option>
            ))}
          </Select.Content>
        </Select>
      )}

      {middlewareOptions.length > 0 && (
        <Select
          name="middleware"
          value={filters.middleware}
          onChange={(value) => onFiltersChange({ ...filters, middleware: Array.isArray(value) ? value as string[] : [value as string] })}
          multiple
        >
          <Select.Trigger style={{ minWidth: 200 }}>
            {filters.middleware.length > 0 ? `${filters.middleware.length} middleware` : 'All middleware'}
          </Select.Trigger>
          <Select.Content>
            {middlewareOptions.map(opt => (
              <Select.Option key={opt.id} value={opt.id}>{opt.label}</Select.Option>
            ))}
          </Select.Content>
        </Select>
      )}
    </Flex>
  );
}

