import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { ROLE_LABELS, roleLabel } from '../../constants/roles.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { listAdmins, setAdminStatus } from '../../services/adminService.js';
import { formatDateTime } from '../../utils/format.js';

export default function AdminsPage() {
  const { admin: me, can } = useAuth();
  const [page, setPage] = useState(1);
  const [role, setRole] = useState('');
  const [pending, setPending] = useState(null); // the admin about to be (de)activated
  const [busy, setBusy] = useState(false);

  const { data, error, loading, reload } = useAsync(
    () => listAdmins({ page, limit: 10, role: role || undefined }),
    [page, role]
  );

  // The API enforces all of this too; here we only avoid showing buttons that would be refused.
  const canToggle = (row) =>
    can('admins.deactivate') && row.id !== me.id && (row.role !== 'super_admin' || me.role === 'super_admin');

  async function confirmToggle() {
    setBusy(true);
    try {
      await setAdminStatus(pending.id, !pending.isActive);
      toast.success(pending.isActive ? 'Administrator deactivated' : 'Administrator reactivated');
      setPending(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium text-ink">Admins</h1>
          <p className="mt-1 text-sm text-muted">People who can sign in to this panel.</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          {can('admins.create') && can('admins.assign_roles') && <ButtonLink to="/admins/new">Add admin</ButtonLink>}
          <div>
          <label htmlFor="role-filter" className="mb-1 block text-sm font-medium text-ink">Role</label>
          <select
            id="role-filter"
            value={role}
            onChange={(e) => { setRole(e.target.value); setPage(1); }}
            className="rounded-xl border border-line bg-card px-3 py-2 text-sm"
          >
            <option value="">All roles</option>
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          </div>
        </div>
      </div>

      <Card className="mt-6 p-0">
        {loading && (
          <div className="space-y-3 p-5" role="status" aria-label="Loading admins">
            <Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" />
          </div>
        )}
        {error && (
          <EmptyState title="Could not load admins" description={error.message}>
            <Button onClick={reload}>Try again</Button>
          </EmptyState>
        )}
        {data && data.items.length === 0 && <EmptyState title="No admins found" description="Try a different role filter." />}
        {data && data.items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">Administrators</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Name</th>
                  <th scope="col" className="px-5 py-3 font-medium">Role</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3 font-medium">Last sign-in</th>
                  <th scope="col" className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((row) => (
                  <tr key={row.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3">
                      <Link to={`/admins/${row.id}`} className="font-medium text-ink underline-offset-2 hover:underline">{row.name}</Link>
                      <p className="text-xs text-muted">{row.email}</p>
                    </td>
                    <td className="px-5 py-3">{roleLabel(row.role)}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded px-2.5 py-0.5 text-xs ${row.isActive ? 'bg-brand-100 text-brand-800' : 'bg-danger-soft text-danger-dark'}`}>
                        {row.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-muted">{formatDateTime(row.lastLoginAt)}</td>
                    <td className="px-5 py-3 text-right">
                      {canToggle(row) && (
                        <Button variant={row.isActive ? 'danger' : 'secondary'} size="sm" onClick={() => setPending(row)}>
                          {row.isActive ? 'Deactivate' : 'Reactivate'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {data && <Pagination page={page} totalPages={data.pagination.totalPages} onChange={setPage} />}

      <ConfirmDialog
        open={Boolean(pending)}
        title={pending?.isActive ? 'Deactivate this administrator?' : 'Reactivate this administrator?'}
        message={
          pending?.isActive
            ? `${pending?.name} will be signed out immediately and will not be able to sign in until reactivated.`
            : `${pending?.name} will be able to sign in again.`
        }
        confirmLabel={pending?.isActive ? 'Deactivate' : 'Reactivate'}
        variant={pending?.isActive ? 'danger' : 'primary'}
        loading={busy}
        onConfirm={confirmToggle}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}
