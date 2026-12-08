import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

// Switches between the plans list, the exercise library, and (when signed in) your own workouts and history.
export default function WorkoutTabs() {
  const { user } = useAuth();
  const link = ({ isActive }) => `flex min-h-[40px] items-center rounded-full px-4 text-sm font-medium transition-colors ${isActive ? 'bg-brand-800 text-cream' : 'text-brand-900 hover:bg-brand-50'}`;
  return (
    <nav aria-label="Workouts" className="inline-flex max-w-full flex-wrap gap-1 rounded-full bg-brand-100 p-1">
      <NavLink to="/workouts" end className={link}>Workout plans</NavLink>
      <NavLink to="/exercises" className={link}>Exercises</NavLink>
      {user && <NavLink to="/my-workouts" className={link}>My workouts</NavLink>}
      {user && <NavLink to="/workout-history" className={link}>History</NavLink>}
    </nav>
  );
}
