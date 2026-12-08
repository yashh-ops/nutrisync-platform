import { useEffect, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { deleteMyAccount, downloadMyData } from '../../services/progressService.js';

// Privacy controls: download everything you have saved, or delete the account and all its data.
export default function DataCard() {
  const { endSession } = useAuth();
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function exportData() {
    setExporting(true);
    try {
      await downloadMyData();
      toast.success('Your data was downloaded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExporting(false);
    }
  }

  async function remove(event) {
    event.preventDefault();
    if (!password) { setError('Enter your password to confirm.'); return; }
    setBusy(true);
    try {
      await deleteMyAccount(password);
      endSession(); // the server already ended the session; this clears the app's copy
      toast.success('Your account and data were deleted');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Card as="section" aria-labelledby="data-title">
      <h2 id="data-title" className="text-xl font-medium text-ink">Your data</h2>
      <p className="mt-1 text-sm text-muted">You can take a copy of everything you have saved, or remove it all. Only you can do this for your account.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={exportData} loading={exporting}>Download my data</Button>
        <Button variant="danger" onClick={() => { setPassword(''); setError(''); setOpen(true); }}>Delete my account</Button>
      </div>
      <p className="mt-3 text-xs text-muted">The download is a JSON file with your profile, targets, food, water, workouts, goals, measurements and plans. It never includes your password.</p>

      <dialog ref={dialogRef} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); if (!busy) setOpen(false); }} className="w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-card p-6 shadow-soft backdrop:bg-ink/40">
        <h2 id={titleId} className="text-xl font-medium text-ink">Delete your account?</h2>
        <p className="mt-2 text-sm text-muted">This permanently deletes your account and everything linked to it: food and water logs, workouts, goals, measurements, meal plans and targets. It cannot be undone. Consider downloading your data first.</p>
        <form onSubmit={remove} noValidate className="mt-4 space-y-4">
          <Input label="Your password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={error} />
          <div className="flex justify-end gap-3"><Button variant="secondary" onClick={() => setOpen(false)} disabled={busy}>Cancel</Button><Button type="submit" variant="danger" loading={busy}>Delete everything</Button></div>
        </form>
      </dialog>
    </Card>
  );
}
