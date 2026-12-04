import { Apple, CalendarDays, BarChart3, ChefHat, ClipboardList, Dumbbell, FileText, LayoutDashboard, ScrollText, Settings, Shapes, ShieldCheck, Users } from 'lucide-react';

// `permission` hides the item from people who cannot use it. Hiding is cosmetic; the API enforces access.
// Add an item only when its page exists.
export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, primary: true },
  { to: '/users', label: 'Users', icon: Users, permission: 'users.view', primary: true },
  { to: '/foods', label: 'Foods', icon: Apple, permission: 'nutrition.view', primary: true },
  { to: '/recipes', label: 'Recipes', icon: ChefHat, permission: 'nutrition.view', primary: true },
  { to: '/meal-plan-templates', label: 'Meal plan templates', icon: CalendarDays, permission: 'nutrition.view' },
  { to: '/exercises', label: 'Exercises', icon: Dumbbell, permission: 'workouts.view' },
  { to: '/workout-plans', label: 'Workout plans', icon: ClipboardList, permission: 'workouts.view' },
  { to: '/food-categories', label: 'Food categories', icon: Shapes, permission: 'nutrition.view' },
  { to: '/content', label: 'Content', icon: FileText, permission: 'content.view' },
  { to: '/reports', label: 'Reports', icon: BarChart3, permission: 'analytics.view' },
  { to: '/admins', label: 'Admins', icon: ShieldCheck, permission: 'admins.view' },
  { to: '/settings', label: 'Settings', icon: Settings, permission: 'settings.view' },
  { to: '/audit-logs', label: 'Audit logs', icon: ScrollText, permission: 'audit_logs.view' },
];
