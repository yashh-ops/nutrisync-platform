export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  nutrition_admin: 'Nutrition Admin',
  workout_admin: 'Workout Admin',
};

export const roleLabel = (role) => ROLE_LABELS[role] ?? role;
