import { NavLink } from 'react-router-dom';

export default function ProgressTabs() {
  const link = ({ isActive }) => `flex min-h-[40px] items-center rounded-full px-4 text-sm font-medium transition-colors ${isActive ? 'bg-brand-800 text-cream' : 'text-brand-900 hover:bg-brand-50'}`;
  return (
    <nav aria-label="Progress" className="inline-flex max-w-full flex-wrap gap-1 rounded-full bg-brand-100 p-1">
      <NavLink to="/progress" end className={link}>Overview</NavLink>
      <NavLink to="/progress/goals" className={link}>Goals</NavLink>
      <NavLink to="/progress/measurements" className={link}>Measurements</NavLink>
    </nav>
  );
}
