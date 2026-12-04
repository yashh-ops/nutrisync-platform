import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { usePublicSettings } from '../../hooks/usePublicSettings.js';
import { applyApiError } from '../../utils/forms.js';
import { registerSchema } from '../../utils/validation.js';
import AuthCard from './AuthCard.jsx';

export default function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const { settings } = usePublicSettings();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  async function onSubmit({ name, email, password }) {
    try {
      await registerAccount({ name, email, password }); // confirmPassword is never sent
      toast.success('Account created.');
    } catch (error) {
      applyApiError(error, setError);
    }
  }

  if (settings?.registrationOpen === false) {
    return (
      <AuthCard title="Registration is closed" subtitle="New accounts cannot be created right now. Please check back later." footerText="Already have an account?" footerLink="/login" footerLabel="Sign in">
        <p className="text-sm text-muted">If you already have an account, you can still sign in as usual.</p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="We only ask for what we need. You can add more details later."
      footerText="Already have an account?"
      footerLink="/login"
      footerLabel="Sign in"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {errors.root?.server && (
          <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">
            {errors.root.server.message}
          </p>
        )}
        <Input label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}
