// A loading placeholder with a slow light sweep (stops for reduced-motion). Give it the size of what it stands in for,
// so the page does not jump when the real content arrives.
export function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`animate-shimmer rounded-xl bg-[linear-gradient(90deg,#DDE5D8_0%,#EEF1E8_50%,#DDE5D8_100%)] bg-[length:200%_100%] ${className}`} />;
}
