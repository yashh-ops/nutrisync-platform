import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { createAdmin, getRbacMeta } from '../../services/adminService.js';
import { applyApiError } from '../../utils/forms.js';
import { diffFromDefaults } from '../../utils/permissions.js';
import { createAdminSchema } from '../../utils/validation.js';
import PermissionMatrix from './PermissionMatrix.jsx';
import RoleSelect from './RoleSelect.jsx';

function CreateAdminForm({ meta }) {
  const { admin: me, can } = useAuth();
  const navigate = useNavigate();
  const isSuper = me.role === 'super_admin';

  // Only a Super Admin can create another Super Admin (the API enforces this too).
  const roles = meta.roles.filter((role) => isSuper || role !== 'super_admin');
  const defaultsFor = (role) => (role === 'super_admin' ? meta.permissions : meta.roleDefaults[role] ?? []);

  const [role, setRole] = useState(roles[0]);
  const [selected, setSelected] = useState(() => new Set(defaultsFor(roles[0])));
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(createAdminSchema), defaultValues: { name: '', email: '', password: '' } });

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

  // You can only hand out permissions you hold yourself (the API enforces this too).
  const isDisabled = (permission, checked) => role === 'super_admin' || (!isSuper && !checked && !can(permission));

  async function onSubmit(values) {
    try {
      const created = await createAdmin({
        ...values,
        role,
        ...diffFromDefaults(selected, defaultsFor(role)),
      });
      toast.success('Administrator created');
      navigate(`/admins/${created.id}`);
    } catch (error) {
      if (error.code === 'EMAIL_TAKEN') setError('email', { type: 'server', message: error.message });
      else applyApiError(error, setError);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-6">
      {errors.root?.server && (
        <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root.server.message}</p>
      )}
      <Card className="space-y-4">
        <h2 className="text-xl font-medium text-ink">Account</h2>
        <Input label="Name" autoComplete="off" error={errors.name?.message} {...register('name')} />
        <Input label="Email" type="email" autoComplete="off" error={errors.email?.message} {...register('email')} />
        <Input
          label="Temporary password"
          type="password"
          autoComplete="new-password"
          hint="At least 12 characters, with a letter and a number. Share it securely."
          error={errors.password?.message}
          {...register('password')}
        />
      </Card>

      <Card className="space-y-4">
        <h2 className="text-xl font-medium text-ink">Role and permissions</h2>
        <RoleSelect roles={roles} value={role} onChange={changeRole} />
        {role === 'super_admin' ? (
          <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">A Super Admin always has full access. Permissions cannot be customised.</p>
        ) : (
          <PermissionMatrix
            permissions={meta.permissions}
            defaults={defaultsFor(role)}
            selected={selected}
            onToggle={toggle}
            isDisabled={isDisabled}
          />
        )}
      </Card>

      <div className="flex justify-end gap-3">
        <Link to="/admins" className="inline-flex items-center rounded-lg border border-line px-5 py-2.5 text-sm font-semibold hover:bg-brand-50">Cancel</Link>
        <Button type="submit" loading={isSubmitting}>Create administrator</Button>
      </div>
    </form>
  );
}

export default function CreateAdminPage() {
  const { data: meta, error, loading, reload } = useAsync(getRbacMeta, []);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-medium text-ink">Add administrator</h1>
      <p className="mt-1 text-sm text-muted">Choose a role, then adjust individual permissions if needed.</p>
      {loading && <Skeleton className="mt-6 h-64 w-full" />}
      {error && (
        <Card className="mt-6">
          <EmptyState title="Could not load roles" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState>
        </Card>
      )}
      {meta && <CreateAdminForm meta={meta} />}
    </div>
  );
}
