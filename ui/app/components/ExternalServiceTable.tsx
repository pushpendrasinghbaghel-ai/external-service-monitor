import React from 'react';
import { Text } from '@dynatrace/strato-components/typography';
import { DataTable } from '@dynatrace/strato-components-preview/tables';
import { getIntentLink } from '@dynatrace-sdk/navigation';
import type { ExternalService } from '../types';

interface ExternalServiceTableProps {
  data: ExternalService[];
  loading: boolean;
}

export function ExternalServiceTable({ data, loading }: ExternalServiceTableProps) {
  const columns = React.useMemo(() => [
    {
      header: 'Service',
      accessor: 'serviceName',
      id: 'serviceName',
      cell: ({ rowData }: any) => {
        const service = rowData as ExternalService;
        if (service.entityId) {
          const link = getIntentLink({ 'dt.entity.service': service.entityId, app: 'dynatrace.services' });
          return <a href={link} target="_blank" rel="noopener noreferrer">{service.serviceName}</a>;
        }
        return <Text>{service.serviceName}</Text>;
      },
    },
    {
      header: 'External Domain / IP',
      accessor: 'externalDomain',
      id: 'externalDomain',
    },
    {
      header: 'Direction',
      accessor: 'direction',
      id: 'direction',
      cell: ({ value }: any) => (
        <Text style={{ 
          textTransform: 'capitalize',
          color: value === 'outbound' ? 'var(--dt-color-text-warning)' : 'var(--dt-color-text-info)'
        }}>
          {value}
        </Text>
      ),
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
          <Text style={{ color: rate > 5 ? 'var(--dt-color-text-critical)' : 'inherit' }}>
            {rate.toFixed(2)}%
          </Text>
        );
      },
    },
    {
      header: 'Errors',
      accessor: 'errorCount',
      id: 'errorCount',
      columnType: 'number' as const,
    },
    {
      header: 'Method',
      accessor: 'method',
      id: 'method',
    },
    {
      header: 'Status',
      accessor: 'statusCode',
      id: 'statusCode',
    },
    {
      header: 'Trace',
      accessor: 'traceId',
      id: 'traceId',
      cell: ({ rowData }: any) => {
        const service = rowData as ExternalService;
        if (service.traceId) {
          const link = getIntentLink({ 'trace.id': service.traceId, app: 'dynatrace.classic.distributed.traces' });
          return (
            <a href={link} target="_blank" rel="noopener noreferrer">
              View trace
            </a>
          );
        }
        return <Text>—</Text>;
      },
    },
  ], []);

  return (
    <DataTable data={data} columns={columns}>
      <DataTable.Pagination defaultPageSize={25} pageSizeOptions={[10, 25, 50, 100]} />
    </DataTable>
  );
}
