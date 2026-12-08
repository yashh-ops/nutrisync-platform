// Initials in a green circle. There are no profile photos to upload, so this is what the account shows.
export function Avatar({ name = '', className = 'h-9 w-9 text-sm' }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  return <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-700 font-semibold text-white ${className}`}>{initials}</span>;
}
