const MODULE_LABELS = {
  users: 'Users',
  nutrition: 'Nutrition',
  workouts: 'Workouts',
  content: 'Content',
  analytics: 'Analytics',
  admins: 'Admins',
  settings: 'Settings',
  audit_logs: 'Audit logs',
};

export const moduleLabel = (module) => MODULE_LABELS[module] ?? module;

export function actionLabel(permission) {
  const action = permission.split('.')[1].replace('_', ' ');
  return action.charAt(0).toUpperCase() + action.slice(1);
}

// ['users.view', 'nutrition.view', 'nutrition.create'] -> [{module:'users', items:[...]}, {module:'nutrition', items:[...]}]
export function groupPermissions(list) {
  const groups = new Map();
  list.forEach((permission) => {
    const module = permission.split('.')[0];
    if (!groups.has(module)) groups.set(module, []);
    groups.get(module).push(permission);
  });
  return [...groups].map(([module, items]) => ({ module, items }));
}

// The checkboxes show the FINAL access. The API stores only the differences from the role's defaults:
// anything ticked that the role lacks is "granted", anything unticked that the role has is "revoked".
export function diffFromDefaults(selected, defaults) {
  return {
    grantedPermissions: [...selected].filter((p) => !defaults.includes(p)),
    revokedPermissions: defaults.filter((p) => !selected.has(p)),
  };
}

export const sameSet = (a, b) => a.size === b.size && [...a].every((item) => b.has(item));
