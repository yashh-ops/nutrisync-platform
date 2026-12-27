import { Apple, BookOpen, CalendarDays, ChefHat, Droplets, Dumbbell, Home, TrendingUp, User } from 'lucide-react';

// `primary` items sit on the mobile bottom bar (two either side of the centre "+" button); the rest open from that button.
// Only routes that really exist are listed. Add an item here when its page is built, so the menu never links nowhere.
export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Home', icon: Home, primary: true },
  { to: '/meal-plans', label: 'Meal plans', icon: CalendarDays },
  { to: '/diary', label: 'Diary', icon: BookOpen, primary: true },
  { to: '/foods', label: 'Foods', icon: Apple },
  { to: '/recipes', label: 'Recipes', icon: ChefHat },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell, primary: true },
  { to: '/hydration', label: 'Water', icon: Droplets },
  { to: '/progress', label: 'Progress', icon: TrendingUp, primary: true },
  { to: '/profile', label: 'Profile', icon: User },
];

// The desktop sidebar groups the same destinations under quiet headings. Every route appears once.
export const NAV_GROUPS = [
  { label: 'Overview', paths: ['/dashboard', '/diary'] },
  { label: 'Nutrition', paths: ['/foods', '/recipes', '/meal-plans', '/hydration'] },
  { label: 'Training', paths: ['/workouts'] },
  { label: 'Insights', paths: ['/progress'] },
  { label: 'Account', paths: ['/profile'] },
].map((group) => ({ ...group, items: group.paths.map((path) => NAV_ITEMS.find((item) => item.to === path)).filter(Boolean) }));
