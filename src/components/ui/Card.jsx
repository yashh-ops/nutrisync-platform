// Default padding is dropped when the caller passes its own (for example p-0 for a card whose photo runs edge to edge),
// because with both classes present Tailwind's stylesheet order, not the class order, would decide which one wins.
export function Card({ as: Tag = 'div', className = '', children, ...props }) {
  const ownPadding = /(^|\s)p-\d/.test(className);
  return (
    <Tag className={`rounded-2xl border border-line bg-card ${ownPadding ? '' : 'p-5'} shadow-soft ${className}`} {...props}>
      {children}
    </Tag>
  );
}
