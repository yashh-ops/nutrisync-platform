export function EmptyState({ icon: Icon, title, description, children }) {
  return (
    <div className="flex animate-rise flex-col items-center px-4 py-12 text-center">
      {Icon && <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600"><Icon className="h-6 w-6" aria-hidden="true" /></span>}
      <h2 className="mt-4 text-xl font-medium text-ink">{title}</h2>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
