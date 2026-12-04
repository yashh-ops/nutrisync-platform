import { useState } from 'react';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { listAuditLogs } from '../../services/adminService.js';
import { formatDateTime } from '../../utils/format.js';

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useAsync(() => listAuditLogs({ page, limit: 20 }), [page]);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-medium text-ink">Audit logs</h1>
      <p className="mt-1 text-sm text-muted">A permanent record of administrator actions, newest first.</p>

      <Card className="mt-6 p-0">
        {loading && (
          <div className="space-y-3 p-5" role="status" aria-label="Loading audit logs">
            <Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" />
          </div>
        )}
        {error && (
          <EmptyState title="Could not load audit logs" description={error.message}>
            <Button onClick={reload}>Try again</Button>
          </EmptyState>
        )}
        {data && data.items.length === 0 && <EmptyState title="No activity recorded yet" description="Administrator actions will appear here." />}
        {data && data.items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">Audit log entries</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">When</th>
                  <th scope="col" className="px-5 py-3 font-medium">Administrator</th>
                  <th scope="col" className="px-5 py-3 font-medium">Action</th>
                  <th scope="col" className="px-5 py-3 font-medium">Resource</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((log) => (
                  <tr key={log._id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3 text-muted">{formatDateTime(log.createdAt)}</td>
                    <td className="px-5 py-3">{log.adminEmail}</td>
                    <td className="px-5 py-3 font-medium text-ink">{log.action}</td>
                    <td className="px-5 py-3 text-muted">{log.resourceType || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {data && <Pagination page={page} totalPages={data.pagination.totalPages} onChange={setPage} />}
    </div>
  );
}
