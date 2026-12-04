import { useEffect, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { deleteUser, getUser, setUserStatus } from '../../services/adminService.js';
import { formatDate } from '../../utils/format.js';
import { GOAL_LABELS, USER_STATUS_CLASS, USER_STATUS_LABELS } from './userStatus.js';

// A dialog with an optional reason (and, for deletion, the email that must be typed to confirm).
function ActionDialog({ open, title, message, confirmLabel, variant, needsEmail, expectedEmail, busy, onConfirm, onCancel }) {
  const ref = useRef(null);
  const titleId = useId();
  const [reason, setReason] = useState('');
  const [email, setEmail] = useState('');
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) { setReason(''); setEmail(''); if (!dialog.open) dialog.showModal(); } else if (dialog.open) dialog.close();
  }, [open]);
  const blocked = needsEmail && email.trim().toLowerCase() !== expectedEmail.toLowerCase();

  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); if (!busy) onCancel(); }} className="w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-card p-6 shadow-soft backdrop:bg-ink/40">
      <h2 id={titleId} className="text-xl font-medium text-ink">{title}</h2>
      <p className="mt-2 text-sm text-muted">{message}</p>
      <form onSubmit={(e) => { e.preventDefault(); onConfirm(reason.trim(), email.trim()); }} noValidate className="mt-4 space-y-4">
        {needsEmail && <Input label={`Type ${expectedEmail} to confirm`} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />}
        <div>
          <label htmlFor={`${titleId}-reason`} className="mb-1.5 block text-sm font-medium text-ink">Reason (optional, saved in the audit log)</label>
          <textarea id={`${titleId}-reason`} rows={2} maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
          <p className="mt-1 text-xs text-muted">Do not include personal details.</p>
        </div>
        <div className="flex justify-end gap-3"><Button variant="secondary" onClick={onCancel} disabled={busy}>Cancel</Button><Button type="submit" variant={variant} loading={busy} disabled={blocked}>{confirmLabel}</Button></div>
      </form>
    </dialog>
  );
}

export default function UserDetailPage() {
  const { id } = useParams();
  const { can } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(() => getUser(id), [id]);
  const [dialog, setDialog] = useState(null); // 'status' | 'delete'
  const [busy, setBusy] = useState(false);
  const user = data?.user;
  const activity = data?.activity;

  async function changeStatus(reason) {
    const next = user.status === 'active' ? 'suspended' : 'active';
    setBusy(true);
    try {
      await setUserStatus(id, next, reason);
      toast.success(next === 'suspended' ? 'Account suspended and signed out' : 'Account reactivated');
      setDialog(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(reason, email) {
    setBusy(true);
    try {
      await deleteUser(id, email, reason);
      toast.success('Account and data deleted');
      navigate('/users', { replace: true });
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/users" className="text-sm font-medium text-brand-700 underline underline-offset-2">Back to users</Link>
      {loading && !data && <div className="space-y-4" role="status" aria-label="Loading user"><Skeleton className="h-8 w-60" /><Skeleton className="h-40 w-full" /></div>}
      {error && <Card><EmptyState title={error.status === 404 ? 'User not found' : 'Could not load this user'} description={error.message}>{error.status !== 404 && <Button onClick={reload}>Try again</Button>}</EmptyState></Card>}

      {user && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-medium text-ink">{user.name}</h1>
              <p className="mt-1 text-sm text-muted">{user.email}</p>
            </div>
            <span className={`rounded-md px-3 py-1 text-xs font-medium ${USER_STATUS_CLASS[user.status]}`}>{USER_STATUS_LABELS[user.status]}</span>
          </div>

          <Card as="section" aria-labelledby="account-title">
            <h2 id="account-title" className="text-xl font-medium text-ink">Account</h2>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <div><dt className="text-muted">Joined</dt><dd className="font-medium text-ink">{formatDate(user.createdAt)}</dd></div>
              <div><dt className="text-muted">Setup finished</dt><dd className="font-medium text-ink">{user.onboardingCompleted ? 'Yes' : 'No'}</dd></div>
              <div><dt className="text-muted">Status</dt><dd className="font-medium text-ink">{USER_STATUS_LABELS[user.status]}</dd></div>
            </dl>
          </Card>

          {activity ? (
            <Card as="section" aria-labelledby="activity-title">
              <h2 id="activity-title" className="text-xl font-medium text-ink">Activity (counts only)</h2>
              <p className="mt-1 text-sm text-muted">
                {activity.hasLoggedData ? `Last logged something on ${formatDate(activity.lastActivityDate)}.` : 'This person has not logged anything yet, so there is nothing to measure.'}
              </p>
              <dl className="mt-3 grid gap-3 sm:grid-cols-4">
                {[['Days with food logged', activity.last30Days.daysWithFoodLogged], ['Days with water logged', activity.last30Days.daysWithWaterLogged], ['Workouts completed', activity.last30Days.workoutsCompleted], ['Measurements logged', activity.last30Days.measurementsLogged]].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-cream px-3 py-3"><dt className="text-xs text-muted">{label}</dt><dd className="text-xl font-bold text-ink">{value}</dd><dd className="text-xs text-muted">last 30 days</dd></div>
                ))}
              </dl>
              {activity.goals.length > 0 && (
                <>
                  <h3 className="mt-4 text-sm font-medium text-ink">Active goals</h3>
                  <ul className="mt-2 divide-y divide-line text-sm">
                    {activity.goals.map((g, i) => (
                      <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                        <span className="text-ink">{GOAL_LABELS[g.type]}{g.target !== undefined && ` (${g.target})`}</span>
                        <span className="text-muted">{g.thisWeek ? `This week: ${g.thisWeek.count}${g.thisWeek.met ? ' (reached)' : ''}` : 'Values are private'}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <p className="mt-4 text-xs text-muted">Meal contents, weights, measurements and other health details are never shown to administrators.</p>
            </Card>
          ) : (
            <Card><p className="text-sm text-muted">Your permissions do not include activity summaries.</p></Card>
          )}

          {(can('users.suspend') || can('users.delete')) && (
            <Card as="section" aria-labelledby="actions-title">
              <h2 id="actions-title" className="text-xl font-medium text-ink">Account actions</h2>
              <div className="mt-3 flex flex-wrap gap-3">
                {can('users.suspend') && user.status !== 'deactivated' && (
                  <Button variant={user.status === 'active' ? 'secondary' : 'primary'} onClick={() => setDialog('status')}>{user.status === 'active' ? 'Suspend account' : 'Reactivate account'}</Button>
                )}
                {can('users.delete') && <Button variant="danger" onClick={() => setDialog('delete')}>Delete account and data</Button>}
              </div>
              {user.status === 'deactivated' && <p className="mt-3 text-xs text-muted">This account was closed by the user, so its status cannot be changed.</p>}
            </Card>
          )}

          <ActionDialog
            open={dialog === 'status'} busy={busy} onCancel={() => setDialog(null)} onConfirm={changeStatus}
            title={user.status === 'active' ? 'Suspend this account?' : 'Reactivate this account?'}
            message={user.status === 'active' ? 'The person is signed out everywhere immediately and cannot sign in until you reactivate the account. Their data is kept.' : 'The person will be able to sign in again.'}
            confirmLabel={user.status === 'active' ? 'Suspend' : 'Reactivate'} variant={user.status === 'active' ? 'danger' : 'primary'}
          />
          <ActionDialog
            open={dialog === 'delete'} busy={busy} onCancel={() => setDialog(null)} onConfirm={remove} needsEmail expectedEmail={user.email}
            title="Delete this account permanently?"
            message="The account and everything linked to it (food and water logs, workouts, goals, measurements, meal plans, targets) is erased and cannot be recovered. The audit log keeps the account id and your reason, not their email or data."
            confirmLabel="Delete everything" variant="danger"
          />
        </>
      )}
    </div>
  );
}
