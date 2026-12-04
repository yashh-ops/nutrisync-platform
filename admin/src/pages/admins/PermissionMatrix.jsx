import { actionLabel, groupPermissions, moduleLabel } from '../../utils/permissions.js';

// A grid of checkboxes grouped by module. "Added" / "Removed" tags show where the
// selection differs from the role's defaults (text, not just color).
export default function PermissionMatrix({ permissions, defaults, selected, onToggle, isDisabled }) {
  return (
    <div className="space-y-4">
      {groupPermissions(permissions).map(({ module, items }) => (
        <fieldset key={module} className="rounded-xl border border-line p-4">
          <legend className="px-2 text-sm font-semibold text-ink">{moduleLabel(module)}</legend>
          <div className="grid gap-1 sm:grid-cols-2">
            {items.map((permission) => {
              const checked = selected.has(permission);
              const isDefault = defaults.includes(permission);
              const disabled = isDisabled(permission, checked);
              return (
                <label
                  key={permission}
                  className={`flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm ${disabled ? 'opacity-60' : 'cursor-pointer hover:bg-brand-50'}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onToggle(permission)}
                    className="h-4 w-4 rounded border-line accent-brand-700"
                  />
                  <span className="flex-1 text-ink">{actionLabel(permission)}</span>
                  {checked && !isDefault && <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-800">Added</span>}
                  {!checked && isDefault && <span className="rounded-full bg-danger-soft px-2 py-0.5 text-xs text-danger-dark">Removed</span>}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
