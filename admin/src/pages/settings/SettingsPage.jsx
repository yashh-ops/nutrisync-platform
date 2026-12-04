import { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { listSettings, saveSetting } from '../../services/adminService.js';
import { formatDateTime } from '../../utils/format.js';

function SettingCard({ setting, canEdit, onSave }) {
  const [draft, setDraft] = useState(setting.type === 'boolean' ? setting.value : String(setting.value));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const parsed = setting.type === 'boolean' ? draft : Number(draft);
  const unchanged = parsed === setting.value;
  const risky = setting.type === 'boolean' && draft === false; // switching something off affects visitors

  async function save() {
    if (setting.type === 'integer' && (draft === '' || !Number.isInteger(parsed) || parsed < setting.min || parsed > setting.max)) {
      setError(`Enter a whole number from ${setting.min} to ${setting.max}.`);
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSave(setting.key, parsed);
      toast.success('Setting saved');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
      setConfirming(false);
    }
  }

  return (
    <Card as="li" className="list-none">
      <h2 className="text-xl font-medium text-ink">{setting.label}</h2>
      <p className="mt-1 text-sm text-muted">{setting.description}</p>

      <div className="mt-4 flex flex-wrap items-start gap-4">
        {setting.type === 'boolean' ? (
          <label className="flex items-center gap-3 text-sm text-ink">
            <input type="checkbox" checked={draft} disabled={!canEdit} onChange={(e) => setDraft(e.target.checked)} className="h-5 w-5 rounded border-line accent-brand-700" />
            {draft ? 'On' : 'Off'}
          </label>
        ) : (
          <div className="w-48"><Input label={`Value${setting.unit ? ` (${setting.unit})` : ''}`} type="number" inputMode="numeric" value={draft} disabled={!canEdit} onChange={(e) => setDraft(e.target.value)} error={error} hint={`${setting.min} to ${setting.max}`} /></div>
        )}
        {canEdit && <Button className={setting.type === 'integer' ? 'mt-7' : ''} disabled={unchanged} loading={saving} onClick={() => (risky ? setConfirming(true) : save())}>Save</Button>}
      </div>
      {setting.type === 'boolean' && error && <p role="alert" className="mt-2 text-xs text-danger">{error}</p>}
      <p className="mt-3 text-xs text-muted">Default: {String(setting.default)}{setting.unit ? ` ${setting.unit}` : ''} · {setting.updatedAt ? `last changed ${formatDateTime(setting.updatedAt)}` : 'never changed'}</p>

      <ConfirmDialog open={confirming} title={`Turn off "${setting.label}"?`} confirmLabel="Turn off" loading={saving}
        message="This takes effect straight away for everyone. You can turn it back on at any time." onConfirm={save} onCancel={() => setConfirming(false)} />
    </Card>
  );
}

export default function SettingsPage() {
  const { can } = useAuth();
  const [replaced, setReplaced] = useState(null);
  const { data, error, loading, reload } = useAsync(listSettings, []);
  const settings = replaced ?? data;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-ink">Platform settings</h1>
        <p className="mt-1 text-sm text-muted">Only settings that change how the app behaves are listed here. Secrets and connection details are never shown or editable. Changes are recorded in the audit log.</p>
      </div>
      {loading && !settings && <div className="space-y-3" role="status" aria-label="Loading settings"><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /></div>}
      {error && <Card><EmptyState title="Could not load settings" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}
      {settings && (
        <ul className="space-y-4">
          {settings.map((s) => (
            <SettingCard key={`${s.key}-${s.updatedAt}`} setting={s} canEdit={can('settings.update')} onSave={async (key, value) => setReplaced(await saveSetting(key, value))} />
          ))}
        </ul>
      )}
      <p className="text-xs text-muted">Settings are cached for up to 15 seconds on each server, so a change can take that long to reach every visitor.</p>
    </div>
  );
}
