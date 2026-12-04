import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { roleLabel } from '../../constants/roles.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { getAdmin, getRbacMeta, updateAdminAccess } from '../../services/adminService.js';
import { formatDateTime } from '../../utils/format.js';
import { diffFromDefaults, sameSet } from '../../utils/permissions.js';
import PermissionMatrix from './PermissionMatrix.jsx';
import RoleSelect from './RoleSelect.jsx';

// Explains why the editor is read-only (the API enforces the same rules).
function readOnlyReason({ me, target, can }) {
  if (!can('admins.assign_roles')) return 'You do not have permission to change roles or permissions.';
  if (me.id === target.id) return 'You cannot change your own role or permissions.';
  if (target.role === 'super_admin' && me.role !== 'super_admin') return 'Only a Super Admin can change a Super Admin.';
  return null;
}

function AccessEditor({ target, meta, readOnlyMessage, onSaved }) {
  const { admin: me, can } = useAuth();
  const isSuper = me.role === 'super_admin';
  const readOnly = Boolean(readOnlyMessage);
  const roles = meta.roles.filter((role) => isSuper || role !== 'super_admin' || target.role === 'super_admin');
  const defaultsFor = (role) => (role === 'super_admin' ? meta.permissions : meta.roleDefaults[role] ?? []);

  const [role, setRole] = useState(target.role);
  const [selected, setSelected] = useState(() => new Set(target.effectivePermissions));
  const [saving, setSaving] = useState(false);

  const dirty = role !== target.role || !sameSet(selected, new Set(target.effectivePermissions));

  function changeRole(next) {
    setRole(next);
    setSelected(new Set(defaultsFor(next)));
  }

  function toggle(permission) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(permission)) next.delete(permission);
      else next.add(permission);
      return next;
    });
  }

  const isDisabled = (permission, checked) =>
    readOnly || role === 'super_admin' || (!isSuper && !checked && !can(permission));

  async function save() {
    setSaving(true);
    try {
      await updateAdminAccess(target.id, { role, ...diffFromDefaults(selected, defaultsFor(role)) });
      toast.success('Access updated');
      onSaved();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card as="section" aria-labelledby="access-title" className="mt-6 space-y-4">
      <h2 id="access-title" className="text-xl font-medium text-ink">Role and permissions</h2>
      {readOnly && <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">{readOnlyMessage}</p>}
      <RoleSelect roles={roles} value={role} onChange={changeRole} disabled={readOnly} />
      {role === 'super_admin' ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">A Super Admin always has full access.</p>
      ) : (
        <PermissionMatrix
          permissions={meta.permissions}
          defaults={defaultsFor(role)}
          selected={selected}
          onToggle={toggle}
          isDisabled={isDisabled}
        />
      )}
      {!readOnly && (
        <div className="flex items-center justify-end gap-3">
          {dirty && <p className="text-sm text-muted">You have unsaved changes.</p>}
          <Button onClick={save} disabled={!dirty} loading={saving}>Save changes</Button>
        </div>
      )}
    </Card>
  );
}

export default function AdminDetailPage() {
  const { id } = useParams();
  const { admin: me, can } = useAuth();
  const { data, error, loading, reload } = useAsync(
    async () => ({ target: await getAdmin(id), meta: await getRbacMeta() }),
    [id]
  );

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/admins" className="text-sm font-medium text-brand-700 underline underline-offset-2">Back to admins</Link>
      {loading && <div className="mt-6 space-y-4" role="status" aria-label="Loading administrator"><Skeleton className="h-8 w-60" /><Skeleton className="h-64 w-full" /></div>}
      {error && (
        <Card className="mt-6">
          <EmptyState
            title={error.status === 404 ? 'Administrator not found' : 'Could not load this administrator'}
            description={error.message}
          >
            {error.status !== 404 && <Button onClick={reload}>Try again</Button>}
          </EmptyState>
        </Card>
      )}
      {data && (
        <>
          <h1 className="mt-4 text-2xl font-medium text-ink">{data.target.name}</h1>
          <p className="mt-1 text-sm text-muted">{data.target.email}</p>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <div><dt className="text-muted">Role</dt><dd className="font-medium text-ink">{roleLabel(data.target.role)}</dd></div>
            <div><dt className="text-muted">Status</dt><dd className="font-medium text-ink">{data.target.isActive ? 'Active' : 'Deactivated'}</dd></div>
            <div><dt className="text-muted">Last sign-in</dt><dd className="font-medium text-ink">{formatDateTime(data.target.lastLoginAt)}</dd></div>
          </dl>
          <AccessEditor
            key={data.target.updatedAt}
            target={data.target}
            meta={data.meta}
            readOnlyMessage={readOnlyReason({ me, target: data.target, can })}
            onSaved={reload}
          />
        </>
      )}
    </div>
  );
}
