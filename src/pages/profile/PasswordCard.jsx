import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { changePassword } from '../../services/authService.js';
import { applyApiError } from '../../utils/forms.js';
import { changePasswordSchema } from '../../utils/validation.js';

export default function PasswordCard() {
  const { logoutAll } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const {
    register, handleSubmit, reset, setError, formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(changePasswordSchema), defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } });

  async function onSubmit({ currentPassword, newPassword }) {
    try {
      await changePassword({ currentPassword, newPassword });
      toast.success('Password updated. Your other devices were signed out.');
      reset();
    } catch (error) {
      if (error.code === 'INVALID_CREDENTIALS') setError('currentPassword', { type: 'server', message: error.message });
      else applyApiError(error, setError);
    }
  }

  async function signOutEverywhere() {
    setSigningOut(true);
    try {
      await logoutAll(); // clears the user; ProtectedRoute redirects to sign-in
    } catch (error) {
      toast.error(error.message);
      setSigningOut(false);
      setConfirmOpen(false);
    }
  }

  return (
    <Card as="section" aria-labelledby="security-title">
      <h2 id="security-title" className="text-xl font-medium text-ink">Security</h2>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-4">
        {errors.root?.server && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root.server.message}</p>}
        <Input label="Current password" type="password" autoComplete="current-password" error={errors.currentPassword?.message} {...register('currentPassword')} />
        <Input label="New password" type="password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number." error={errors.newPassword?.message} {...register('newPassword')} />
        <Input label="Confirm new password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        <Button type="submit" loading={isSubmitting}>Change password</Button>
      </form>
      <div className="mt-6 border-t border-line pt-4">
        <p className="text-sm text-muted">Signed in somewhere you no longer use? Sign out of every device, including this one.</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => setConfirmOpen(true)}>Sign out of all devices</Button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title="Sign out of all devices?"
        message="You will be signed out here too and will need to sign in again."
        confirmLabel="Sign out everywhere"
        variant="primary"
        loading={signingOut}
        onConfirm={signOutEverywhere}
        onCancel={() => setConfirmOpen(false)}
      />
    </Card>
  );
}
