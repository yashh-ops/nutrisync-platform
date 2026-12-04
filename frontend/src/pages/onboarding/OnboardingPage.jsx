import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Navigate, useNavigate } from 'react-router-dom';
import { Logo } from '../../components/common/Logo.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { saveProfile } from '../../services/profileService.js';
import { localDateKey } from '../../utils/dates.js';
import { applyApiError } from '../../utils/forms.js';
import { API_FIELD_TO_FORM, buildProfileSchemas, formToPayload, profileToForm } from '../../utils/profileForm.js';
import TargetSummary, { describeMissing } from '../nutrition/TargetSummary.jsx';
import { AboutFields, FoodFields, GoalFields } from '../profile/ProfileFields.jsx';

const STEPS = [
  { schema: 'about', title: 'About you', text: 'A few details let us estimate your daily energy needs. You can change any of this later.', Fields: AboutFields, fields: ['dateOfBirth', 'sex', 'weight', 'weightUnit', 'heightCm', 'heightFt', 'heightIn', 'heightUnit'] },
  { schema: 'goals', title: 'Your goal', text: 'Your activity and goal decide how your targets are set.', Fields: GoalFields, fields: ['activityLevel', 'fitnessGoal', 'weightDirection', 'workoutsPerWeek'] },
  { schema: 'full', title: 'Food preferences', text: 'Optional. Tell us how you like to eat.', Fields: FoodFields, fields: ['dietaryPreferences'] },
];
const LAST = STEPS.length - 1;

function Result({ target, onContinue }) {
  const ready = target?.target;
  return (
    <Card className="mt-6 w-full max-w-xl p-6 sm:p-8">
      <h1 className="text-xl font-medium text-ink">You're all set</h1>
      {ready ? (
        <div className="mt-4">
          <p className="mb-4 text-sm text-muted">Here are your estimated daily targets. You can adjust or replace them any time from your profile.</p>
          <TargetSummary target={target.target} isEstimate disclaimer="These numbers are estimates for general guidance, not medical advice." />
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">
          {target?.message ?? `We could not calculate targets yet${target?.missing?.length ? `: add your ${describeMissing(target.missing)} in your profile` : ''}.`}
        </p>
      )}
      <Button className="mt-6 w-full" onClick={onContinue}>Go to dashboard</Button>
    </Card>
  );
}

export default function OnboardingPage() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const schemas = useMemo(() => buildProfileSchemas({ required: true }), []);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [skipping, setSkipping] = useState(false);

  // Each step validates only its own fields; the last step validates everything.
  const stepRef = useRef(0);
  stepRef.current = step;
  const form = useForm({
    defaultValues: profileToForm(user),
    resolver: (values, context, options) => zodResolver(schemas[STEPS[stepRef.current].schema])(values, context, options),
  });
  const { handleSubmit, setError, trigger, formState: { errors, isSubmitting } } = form;

  if (user.onboardingCompleted && !result) return <Navigate to="/dashboard" replace />;

  async function next() {
    if (await trigger()) setStep((s) => s + 1);
  }

  async function onSubmit(values) {
    try {
      const response = await saveProfile({ ...formToPayload(values, localDateKey()), onboardingCompleted: true });
      setResult(response.target ?? { status: 'unavailable' });
      updateUser(response.user);
    } catch (error) {
      applyApiError(error, setError, API_FIELD_TO_FORM);
    }
  }

  // If an earlier step has an error, go back to it.
  function onInvalid(formErrors) {
    const index = STEPS.findIndex((s) => s.fields.some((field) => formErrors[field]));
    if (index >= 0) setStep(index);
  }

  async function skip() {
    setSkipping(true);
    try {
      const response = await saveProfile({ onboardingCompleted: true });
      updateUser(response.user);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(error.message);
      setSkipping(false);
    }
  }

  const { title, text, Fields } = STEPS[step];

  return (
    <main className="flex min-h-screen flex-col items-center px-4 py-10">
      <Logo />
      {result ? (
        <Result target={result} onContinue={() => navigate('/dashboard', { replace: true })} />
      ) : (
        <Card className="mt-6 w-full max-w-xl p-6 sm:p-8">
          <p className="text-xs font-medium text-muted" aria-live="polite">Step {step + 1} of {STEPS.length}</p>
          <div className="mt-2 h-1.5 rounded-full bg-brand-100" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-label="Onboarding progress">
            <div className="h-1.5 rounded-full bg-brand-700 transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
          <h1 className="mt-5 text-xl font-medium text-ink">{title}</h1>
          <p className="mt-1 text-sm text-muted">{text}</p>

          <form
            noValidate
            className="mt-6"
            onSubmit={(event) => {
              if (step < LAST) {
                event.preventDefault(); // Enter moves to the next step instead of submitting early
                next();
              } else {
                handleSubmit(onSubmit, onInvalid)(event);
              }
            }}
          >
            {errors.root?.server && <p role="alert" className="mb-4 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root.server.message}</p>}
            <Fields form={form} />
            <div className="mt-8 flex items-center justify-between gap-3">
              <div className="flex gap-3">
                {step > 0 && <Button variant="secondary" onClick={() => setStep(step - 1)}>Back</Button>}
                <Button variant="ghost" onClick={skip} loading={skipping}>Skip for now</Button>
              </div>
              {step < LAST ? <Button onClick={next}>Next</Button> : <Button type="submit" loading={isSubmitting}>Finish</Button>}
            </div>
          </form>
        </Card>
      )}
    </main>
  );
}
