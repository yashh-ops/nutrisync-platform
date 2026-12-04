import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { applyApiError } from '../../utils/forms.js';
import { loginSchema } from '../../utils/validation.js';
import AuthCard from './AuthCard.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  // On success the user becomes set and PublicOnlyRoute redirects to the dashboard.
  async function onSubmit(values) {
    try {
      await login(values);
    } catch (error) {
      applyApiError(error, setError);
    }
  }

  return (
    <AuthCard
      title="Sign in"
      subtitle="Sign in to your account."
      footerText="New to NutriSync?"
      footerLink="/register"
      footerLabel="Create an account"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {errors.root?.server && (
          <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">
            {errors.root.server.message}
          </p>
        )}
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Sign in
        </Button>
      </form>
    </AuthCard>
  );
}
