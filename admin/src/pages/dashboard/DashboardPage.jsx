import { Link } from 'react-router-dom';
import ChartFrame from '../../components/charts/ChartFrame.jsx';
import DailyBars from '../../components/charts/DailyBars.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { roleLabel } from '../../constants/roles.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { getDashboard } from '../../services/adminService.js';
import { formatDateTime, shortDay } from '../../utils/format.js';

// A large figure with its label, as on the reference dashboard.
const StatCard = ({ label, value, note, to }) => (
  <Card className="p-4">
    <dt className="text-sm text-muted">{to ? <Link to={to} className="underline underline-offset-2">{label}</Link> : label}</dt>
    <dd className="mt-1 text-3xl font-bold tabular text-ink">{value}</dd>
    {note && <dd className="mt-0.5 text-xs text-muted">{note}</dd>}
  </Card>
);

// Published items by kind, as a ring. Colours come from the palette; the legend repeats every number, so colour is never the only cue.
const DONUT = ['stroke-brand-800', 'stroke-brand-600', 'stroke-brand-400', 'stroke-accent'];
const DOT = ['bg-brand-800', 'bg-brand-600', 'bg-brand-400', 'bg-accent'];
function ContentDonut({ rows }) {
  const total = rows.reduce((sum, r) => sum + r.value, 0);
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-6">
      <div role="img" aria-label={`${total} published items: ${rows.map((r) => `${r.value} ${r.label}`).join(', ')}`} className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="14" className="stroke-brand-100" />
          {total > 0 && rows.map((r, i) => {
            const length = (r.value / total) * circumference;
            const el = <circle key={r.label} cx="60" cy="60" r={radius} fill="none" strokeWidth="14" className={DONUT[i % DONUT.length]} strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} />;
            offset += length;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-2xl font-bold tabular text-ink">{total.toLocaleString()}</span><span className="text-xs text-muted">published</span></div>
      </div>
      <ul className="min-w-[8rem] flex-1 space-y-2 text-sm">
        {rows.map((r, i) => (
          <li key={r.label} className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-ink"><span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${DOT[i % DOT.length]}`} />{r.label}</span>
            <span className="tabular text-muted">{r.value.toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const CONTENT_ROWS = [
  ['foods', 'Foods', '/foods'], ['recipes', 'Recipes', '/recipes'], ['exercises', 'Exercises', '/exercises'], ['workoutPlans', 'Workout plans', '/workout-plans'],
];

// Group "nutrition.view", "nutrition.create" ... under "nutrition".
function groupByModule(permissions) {
  return permissions.reduce((groups, permission) => {
    const [module, action] = permission.split('.');
    (groups[module] ??= []).push(action);
    return groups;
  }, {});
}

// Every number comes from the database, and a section only appears if this admin has the permission for it.
export default function DashboardPage() {
  const { admin } = useAuth();
  const { data, error, loading, reload } = useAsync(getDashboard, []);
  const sections = data?.sections ?? {};
  const groups = groupByModule(admin.effectivePermissions);
  const { users, engagement, content, recentActivity } = sections;
  const noSections = data && Object.keys(sections).length === 0;

  const statCards = [
    users && { label: 'Registered users', value: users.total.toLocaleString(), note: users.byStatus.suspended ? `${users.byStatus.suspended} suspended` : undefined, to: '/users' },
    engagement && { label: 'Active in 30 days', value: engagement.activeLast30Days.toLocaleString(), note: `${engagement.activeLast7Days.toLocaleString()} in the last 7 days` },
    users && { label: 'New in 7 days', value: users.newLast7Days.toLocaleString(), note: `${users.newLast30Days.toLocaleString()} in 30 days` },
    content?.recipes && { label: 'Published recipes', value: content.recipes.published.toLocaleString(), note: `${content.recipes.draft} draft`, to: '/recipes' },
    content?.exercises && { label: 'Published exercises', value: content.exercises.published.toLocaleString(), note: `${content.exercises.draft} draft`, to: '/exercises' },
  ].filter(Boolean).slice(0, 4);
  const donutRows = content ? CONTENT_ROWS.filter(([key]) => content[key]).map(([key, label]) => ({ label, value: content[key].published })) : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-3xl font-medium text-ink">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">{admin.name}, {roleLabel(admin.role)}. You only see the areas your permissions allow.</p>
      </div>

      {loading && !data && <div className="space-y-4" role="status" aria-label="Loading dashboard"><Skeleton className="h-32 w-full" /><Skeleton className="h-64 w-full" /></div>}
      {error && <Card><EmptyState title="Could not load the dashboard" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}

      {statCards.length > 0 && <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">{statCards.map((c) => <StatCard key={c.label} {...c} />)}</dl>}

      {(users || content) && (
        <div className="grid gap-6 lg:grid-cols-3">
          {users && (
            <div className={content ? 'lg:col-span-2' : 'lg:col-span-3'}>
              <ChartFrame
                title="New registrations per day (last 30 days)"
                summary={`${users.newLast30Days} ${users.newLast30Days === 1 ? 'person' : 'people'} registered in the last 30 days.`}
                columns={['Date', 'Registrations']} rows={users.registrationsPerDay.map((d) => [d.date, d.count])}
              >
                <DailyBars data={users.registrationsPerDay.map((d) => ({ date: d.date, value: d.count }))} tick={shortDay} valueLabel="Registrations" />
              </ChartFrame>
            </div>
          )}
          {content && (
            <Card as="section" aria-labelledby="content-title" className={users ? '' : 'lg:col-span-3'}>
              <h2 id="content-title" className="text-xl font-medium text-ink">Content overview</h2>
              <ContentDonut rows={donutRows} />
              <p className="mt-4 text-xs text-muted">Drafts are not counted.{' '}{CONTENT_ROWS.filter(([key]) => content[key]).map(([key, label, to]) => <Link key={key} to={to} className="mr-2 underline underline-offset-2">{label}</Link>)}</p>
            </Card>
          )}
        </div>
      )}

      {engagement && <p className="text-xs text-muted">How "active" is defined: {engagement.definition}</p>}

      {recentActivity && (
        <Card as="section" aria-labelledby="activity-title">
          <div className="flex items-center justify-between gap-3"><h2 id="activity-title" className="text-xl font-medium text-ink">Recent administrator activity</h2><Link to="/audit-logs" className="text-sm font-medium text-brand-700 underline underline-offset-2">Audit logs</Link></div>
          {recentActivity.length === 0 ? <p className="mt-3 text-sm text-muted">No activity recorded yet.</p> : (
            <ul className="mt-3 divide-y divide-line">
              {recentActivity.map((a) => <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm"><span><span className="font-medium text-ink">{a.action}</span> <span className="text-muted">by {a.adminEmail}</span></span><span className="text-xs text-muted">{formatDateTime(a.createdAt)}</span></li>)}
            </ul>
          )}
        </Card>
      )}

      {noSections && <Card><p className="text-sm text-muted">There are no metrics for your permissions yet. Ask a Super Admin if you need more access.</p></Card>}

      <Card as="section" aria-labelledby="access-heading">
        <h2 id="access-heading" className="text-xl font-medium text-ink">Your access</h2>
        <p className="mt-1 text-sm text-muted">What your account can do. A Super Admin can change this.</p>
        {Object.keys(groups).length === 0 ? <p className="mt-4 text-sm text-muted">Your account has no permissions yet.</p> : (
          <dl className="mt-4 space-y-3">
            {Object.entries(groups).map(([module, actions]) => (
              <div key={module} className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-4">
                <dt className="w-32 shrink-0 text-sm font-medium capitalize text-ink">{module.replace('_', ' ')}</dt>
                <dd className="flex flex-wrap gap-1.5">{actions.map((action) => <span key={action} className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs text-brand-800">{action.replace('_', ' ')}</span>)}</dd>
              </div>
            ))}
          </dl>
        )}
      </Card>
    </div>
  );
}
