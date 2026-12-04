import { useState } from 'react';
import toast from 'react-hot-toast';
import ChartFrame from '../../components/charts/ChartFrame.jsx';
import DailyBars from '../../components/charts/DailyBars.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { downloadReportCsv, getReport } from '../../services/adminService.js';
import { shortDay } from '../../utils/format.js';

const REPORTS = [
  { value: 'user-activity', label: 'Registrations and active users' },
  { value: 'nutrition', label: 'Food logging' },
  { value: 'workouts', label: 'Workouts' },
  { value: 'goals', label: 'Goals (current snapshot)' },
  { value: 'content', label: 'Most used content' },
  { value: 'operations', label: 'Administrator activity' },
];
const MAX_DAYS = 92;

const keyOf = (date) => date.toISOString().slice(0, 10);
const daysAgo = (n) => keyOf(new Date(Date.now() - n * 86400000));
const spanDays = (from, to) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000) + 1;

function ReportTable({ table, canExport, exporting, onExport }) {
  const hasChart = table.chart && table.rows.length > 0 && table.rows[0].date;
  return (
    <section className="space-y-3" aria-label={table.title}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-medium text-ink">{table.title}</h2>
        {canExport && <Button size="sm" variant="secondary" onClick={() => onExport(table.name)} loading={exporting === table.name}>Export CSV</Button>}
      </div>

      {hasChart && (
        <ChartFrame
          title={table.title}
          summary={`${table.rows.length} days. Days with no events show as 0 here because these are counts of platform events.`}
          columns={['Date', table.chart.label]} rows={table.rows.map((r) => [r.date, r[table.chart.key]])}
        >
          <DailyBars data={table.rows.map((r) => ({ date: r.date, value: r[table.chart.key] }))} tick={shortDay} valueLabel={table.chart.label} />
        </ChartFrame>
      )}

      {table.rows.length === 0 ? (
        <Card><p className="text-sm text-muted">Nothing to show for this period. For lists of popular items, entries used by fewer than 3 people are left out.</p></Card>
      ) : (
        <details className="rounded-2xl border border-line bg-card" open={!hasChart}>
          <summary className="cursor-pointer px-5 py-3 text-sm font-medium text-ink">{hasChart ? 'Show the numbers as a table' : 'Table'}</summary>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[28rem] text-left text-sm">
              <caption className="sr-only">{table.title}</caption>
              <thead className="border-y border-line text-muted"><tr>{table.columns.map((c) => <th key={c.key} scope="col" className="px-5 py-2.5 font-medium">{c.label}</th>)}</tr></thead>
              <tbody>{table.rows.map((row, i) => <tr key={i} className="border-b border-line last:border-0">{table.columns.map((c) => <td key={c.key} className="px-5 py-2.5 text-ink">{row[c.key]}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}

export default function ReportsPage() {
  const { can } = useAuth();
  const [report, setReport] = useState('user-activity');
  const [from, setFrom] = useState(daysAgo(29));
  const [to, setTo] = useState(daysAgo(0));
  const [exporting, setExporting] = useState('');

  const span = from && to ? spanDays(from, to) : 0;
  const problem = !from || !to ? 'Choose both dates.' : from > to ? '"From" must not be after "to".' : span > MAX_DAYS ? `Choose at most ${MAX_DAYS} days.` : '';
  const { data, error, loading, reload } = useAsync(() => (problem ? Promise.resolve(null) : getReport(report, { from, to })), [report, from, to]);
  const current = data && data.report === report && data.from === from && data.to === to ? data : null; // never show another report's numbers

  const preset = (days) => { setFrom(daysAgo(days - 1)); setTo(daysAgo(0)); };

  async function exportTable(table) {
    setExporting(table);
    try {
      await downloadReportCsv(report, table, { from, to });
      toast.success('Report downloaded. The export was recorded in the audit log.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExporting('');
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-ink">Reports</h1>
        <p className="mt-1 text-sm text-muted">Totals across all users. Nothing here is about an individual, and popular-item lists hide anything used by fewer than 3 people.</p>
      </div>

      <Card className="grid gap-3 sm:grid-cols-3">
        <Select label="Report" value={report} onChange={(e) => setReport(e.target.value)} options={REPORTS} className="sm:col-span-3" />
        <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        <div className="flex items-end gap-2">
          {[7, 30, 90].map((d) => <Button key={d} size="sm" variant="secondary" onClick={() => preset(d)}>{d} days</Button>)}
        </div>
        {problem && <p role="alert" className="text-sm text-danger sm:col-span-3">{problem}</p>}
      </Card>

      {!problem && loading && !current && <div className="space-y-4" role="status" aria-label="Loading report"><Skeleton className="h-24 w-full" /><Skeleton className="h-64 w-full" /></div>}
      {!problem && error && <Card><EmptyState title="Could not load this report" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}

      {current && (
        <>
          <details className="rounded-2xl border border-line bg-card px-5 py-4 text-sm" open>
            <summary className="cursor-pointer font-medium text-ink">How is this calculated?</summary>
            <p className="mt-2 text-muted">{current.definition}</p>
          </details>
          {current.summary.length > 0 && (
            <dl className="grid gap-3 sm:grid-cols-3">
              {current.summary.map((item) => <div key={item.label} className="rounded-2xl border border-line bg-card px-4 py-3 shadow-soft"><dt className="text-xs text-muted">{item.label}</dt><dd className="mt-0.5 text-xl font-bold text-ink">{item.value.toLocaleString()}</dd></div>)}
            </dl>
          )}
          {current.tables.map((table) => <ReportTable key={table.name} table={table} canExport={can('analytics.export')} exporting={exporting} onExport={exportTable} />)}
        </>
      )}
    </div>
  );
}
