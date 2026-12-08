import { Link } from 'react-router-dom';

// Admin-managed links are validated on the server; this re-checks them so a bad value can never become a script link.
// Paths on this site use the router; https links open normally with rel protections.
export function isSafeLink(value) {
  if (typeof value !== 'string') return false;
  if (/^\/(?!\/)[A-Za-z0-9\-._~!$&'()*+,;=:@%/?#]*$/.test(value)) return true;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export function SafeLink({ to, children, className }) {
  if (!isSafeLink(to)) return <span className={className}>{children}</span>;
  if (to.startsWith('/')) return <Link to={to} className={className}>{children}</Link>;
  return <a href={to} className={className} rel="noopener noreferrer" target="_blank">{children}</a>;
}
