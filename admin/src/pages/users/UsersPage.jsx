import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { listUsers } from '../../services/adminService.js';
import { formatDate } from '../../utils/format.js';
import { USER_STATUS_CLASS, USER_STATUS_LABELS } from './userStatus.js';

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const q = useDebounced(search.trim(), 300);
  const { data, error, loading, reload } = useAsync(() => listUsers({ page, limit: 15, q: q || undefined, status: status || undefined }), [page, q, status]);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-medium text-ink">Users</h1>
      <p className="mt-1 text-sm text-muted">Account details only. Health information, meals and measurements are never shown here.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="user-search" className="mb-1.5 block text-sm font-medium text-ink">Search</label>
          <input id="user-search" type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Name or email" className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
        </div>
        <Select label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          options={[{ value: '', label: 'All' }, ...Object.entries(USER_STATUS_LABELS).map(([value, label]) => ({ value, label }))]} />
      </div>

      <Card className="mt-6 p-0">
        {loading && !data && <div className="space-y-3 p-5" role="status" aria-label="Loading users"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>}
        {error && <EmptyState title="Could not load users" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState>}
        {data && data.items.length === 0 && <EmptyState title="No users found" description={search || status ? 'Try changing the filters.' : 'Nobody has registered yet.'} />}
        {data && data.items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">Users</caption>
              <thead className="border-b border-line text-muted">
                <tr><th scope="col" className="px-5 py-3 font-medium">User</th><th scope="col" className="px-5 py-3 font-medium">Status</th><th scope="col" className="px-5 py-3 font-medium">Joined</th></tr>
              </thead>
              <tbody>
                {data.items.map((user) => (
                  <tr key={user.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3"><Link to={`/users/${user.id}`} className="font-medium text-ink underline-offset-2 hover:underline">{user.name}</Link><p className="text-xs text-muted">{user.email}</p></td>
                    <td className="px-5 py-3"><span className={`rounded px-2.5 py-0.5 text-xs ${USER_STATUS_CLASS[user.status]}`}>{USER_STATUS_LABELS[user.status]}</span></td>
                    <td className="px-5 py-3 text-muted">{formatDate(user.createdAt)}</td>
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
