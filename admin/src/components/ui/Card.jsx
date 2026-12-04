export function Card({ as: Tag = 'div', className = '', children, ...props }) {
  return (
    <Tag className={`rounded-2xl border border-line bg-card p-5 shadow-soft ${className}`} {...props}>
      {children}
    </Tag>
  );
}
