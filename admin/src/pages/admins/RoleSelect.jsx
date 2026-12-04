import { useId } from 'react';
import { roleLabel } from '../../constants/roles.js';

export default function RoleSelect({ roles, value, onChange, disabled }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">Role</label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm disabled:opacity-60"
      >
        {roles.map((role) => (
          <option key={role} value={role}>{roleLabel(role)}</option>
        ))}
      </select>
      <p className="mt-1.5 text-xs text-muted">Changing the role resets the permissions below to that role's defaults.</p>
    </div>
  );
}
