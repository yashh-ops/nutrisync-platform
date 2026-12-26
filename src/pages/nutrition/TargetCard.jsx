import { zodResolver } from '@hookform/resolvers/zod';
import { Target } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { fetchCurrentTarget, recalculateTarget, saveManualTarget } from '../../services/profileService.js';
import { localDateKey } from '../../utils/dates.js';
import { applyApiError } from '../../utils/forms.js';
import TargetSummary, { describeMissing } from './TargetSummary.jsx';

const toNumber = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v));
const whole = (label, min, max) =>
  z.preprocess(toNumber, z.number({ required_error: `Enter ${label}`, invalid_type_error: 'Enter a number' }).int('Use a whole number').min(min, `Use ${min} to ${max}`).max(max, `Use ${min} to ${max}`));

const manualSchema = z.object({
  calories: whole('calories', 800, 10000),
  proteinG: whole('protein', 0, 1000),
  carbsG: whole('carbs', 0, 1000),
  fatG: whole('fat', 0, 1000),
  fiberG: z.preprocess(toNumber, z.number({ invalid_type_error: 'Enter a number' }).int('Use a whole number').min(0).max(200).optional()),
});

function ManualForm({ initial, onSaved, onCancel }) {
  const {
    register, handleSubmit, setError, formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(manualSchema),
    defaultValues: { calories: initial?.calories ?? '', proteinG: initial?.proteinG ?? '', carbsG: initial?.carbsG ?? '', fatG: initial?.fatG ?? '', fiberG: initial?.fiberG ?? '' },
  });

  async function onSubmit(values) {
    try {
      await saveManualTarget({ ...values, today: localDateKey() });
      toast.success('Your targets were saved');
      onSaved();
    } catch (error) {
      applyApiError(error, setError);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-4 rounded-xl border border-line p-4">
      <p className="text-sm text-muted">Enter the numbers you want to aim for. They will not change when you edit your profile.</p>
      {errors.root?.server && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root.server.message}</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input label="Calories (kcal)" type="number" inputMode="numeric" error={errors.calories?.message} {...register('calories')} />
        <Input label="Protein (g)" type="number" inputMode="numeric" error={errors.proteinG?.message} {...register('proteinG')} />
        <Input label="Carbs (g)" type="number" inputMode="numeric" error={errors.carbsG?.message} {...register('carbsG')} />
        <Input label="Fat (g)" type="number" inputMode="numeric" error={errors.fatG?.message} {...register('fatG')} />
        <Input label="Fibre (g, optional)" type="number" inputMode="numeric" error={errors.fiberG?.message} {...register('fiberG')} />
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>Save my targets</Button>
      </div>
    </form>
  );
}

// `refreshKey` changes whenever the profile is saved, which reloads the target.
export default function TargetCard({ refreshKey = 0 }) {
  const { data, error, loading, reload } = useAsync(fetchCurrentTarget, [refreshKey]);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  async function useCalculated() {
    setBusy(true);
    try {
      await recalculateTarget(localDateKey());
      toast.success('Switched to calculated targets');
      reload();
    } catch (err) {
      toast.error(err.code === 'PROFILE_INCOMPLETE' ? `Add your ${describeMissing(err.details?.missing)} first.` : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card as="section" aria-labelledby="targets-title">
      <h2 id="targets-title" className="text-xl font-medium text-ink">Daily nutrition targets</h2>

      {loading && <div className="mt-4 space-y-3" role="status" aria-label="Loading targets"><Skeleton className="h-8 w-40" /><Skeleton className="h-20 w-full" /></div>}

      {error && (
        <EmptyState title="Could not load your targets" description={error.message}>
          <Button onClick={reload}>Try again</Button>
        </EmptyState>
      )}

      {data && !data.target && (
        <>
          <EmptyState
            icon={Target}
            title="No targets yet"
            description={
              data.availability?.message ??
              (data.availability?.missing?.length
                ? `Add your ${describeMissing(data.availability.missing)} to get estimated daily targets.`
                : 'Save your details to get estimated daily targets.')
            }
          />
          <div className="flex justify-center"><Button variant="secondary" onClick={() => setEditing(true)}>Set my own targets</Button></div>
        </>
      )}

      {data?.target && (
        <div className="mt-3">
          <TargetSummary target={data.target} isEstimate={data.isEstimate} disclaimer={data.disclaimer} />
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>Set my own targets</Button>
            {!data.isEstimate && <Button variant="ghost" size="sm" onClick={useCalculated} loading={busy}>Use calculated targets</Button>}
          </div>
        </div>
      )}

      {data && editing && (
        <ManualForm
          initial={data.target}
          onCancel={() => setEditing(false)}
          onSaved={() => { setEditing(false); reload(); }}
        />
      )}
    </Card>
  );
}
