import { useLocation } from 'react-router-dom';

// A thin bar that sweeps across the top on every page change, so a tap on a link is answered at once even when the next
// screen is still loading its data. It only animates transform and opacity, and is not shown under reduced motion.
export default function RouteProgress() {
  const { pathname } = useLocation();
  return <div key={pathname} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left animate-route bg-brand-600 motion-reduce:hidden" />;
}
