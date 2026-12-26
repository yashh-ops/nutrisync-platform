import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Avatar } from '../../components/common/Avatar.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { saveProfile } from '../../services/profileService.js';
import { localDateKey } from '../../utils/dates.js';
import { applyApiError } from '../../utils/forms.js';
import { API_FIELD_TO_FORM, buildProfileSchemas, formToPayload, profileToForm } from '../../utils/profileForm.js';
import TargetCard from '../nutrition/TargetCard.jsx';
import DataCard from './DataCard.jsx';
import PasswordCard from './PasswordCard.jsx';
import ProfileSummary from './ProfileSummary.jsx';
import { AboutFields, FoodFields, GoalFields } from './ProfileFields.jsx';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const schema = useMemo(() => buildProfileSchemas({ required: false }).full, []);
  const [targetVersion, setTargetVersion] = useState(0);

  const form = useForm({ resolver: zodResolver(schema), defaultValues: profileToForm(user) });
  const { register, handleSubmit, reset, setError, formState: { errors, isDirty, isSubmitting } } = form;

  async function onSubmit(values) {
    try {
      const response = await saveProfile(formToPayload(values, localDateKey()));
      updateUser(response.user);
      reset(profileToForm(response.user)); // clears the "unsaved" state
      setTargetVersion((v) => v + 1); // reload the targets card
      toast.success(response.target?.status === 'manual_kept' ? 'Profile saved. Your own targets were kept.' : 'Profile saved');
    } catch (error) {
      applyApiError(error, setError, API_FIELD_TO_FORM);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <ProfileSummary user={user} />
      <p className="-mt-2 text-sm text-muted">Everything except your name and email is optional. Clear a field and save to remove it.</p>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6">
        <Card as="section" aria-label="Your account" className="flex flex-col items-center text-center">
          <Avatar name={user.name} className="h-20 w-20 text-2xl" />
          <p className="mt-3 text-lg font-semibold text-ink">{user.name}</p>
          <p className="break-all text-sm text-muted">{user.email}</p>
        </Card>
        <TargetCard refreshKey={targetVersion} />
      </div>

      <div className="space-y-6 lg:col-span-2">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        {errors.root?.server && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root.server.message}</p>}

        <Card as="section" aria-labelledby="account-title" className="space-y-4">
          <h2 id="account-title" className="text-xl font-medium text-ink">Account</h2>
          <Input label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />
          <div>
            <p className="mb-1.5 text-sm font-medium text-ink">Email</p>
            <p className="rounded-xl border border-line bg-cream px-4 py-2.5 text-sm text-muted">{user.email}</p>
          </div>
        </Card>

        <Card as="section" aria-labelledby="about-title">
          <h2 id="about-title" className="mb-4 text-base font-semibold text-ink">About you</h2>
          <AboutFields form={form} />
        </Card>

        <Card as="section" aria-labelledby="goals-title">
          <h2 id="goals-title" className="mb-4 text-base font-semibold text-ink">Activity and goals</h2>
          <GoalFields form={form} />
        </Card>

        <Card as="section" aria-labelledby="food-title">
          <h2 id="food-title" className="mb-4 text-base font-semibold text-ink">Food</h2>
          <FoodFields form={form} />
        </Card>

        <div className="flex items-center justify-end gap-3">
          {isDirty && <p className="text-sm text-muted">You have unsaved changes.</p>}
          <Button type="submit" disabled={!isDirty} loading={isSubmitting}>Save profile</Button>
        </div>
      </form>

      <PasswordCard />
      <DataCard />
      </div>
      </div>
    </div>
  );
}
