// A chart with a text alternative. Sighted users see the chart; screen readers get the caption, a one-line summary
// and a table of the same numbers (the drawing itself is hidden from them, since it adds nothing they can read).
export default function ChartFrame({ title, summary, columns, rows, children }) {
  return (
    <figure className="animate-rise rounded-2xl border border-line bg-card p-5 shadow-soft">
      <figcaption className="font-display text-xl font-medium text-ink">{title}</figcaption>
      <p className="mt-1 text-sm text-muted">{summary}</p>
      <div className="mt-4 h-56" aria-hidden="true">{children}</div>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead><tr>{columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell ?? 'no data'}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  );
}
