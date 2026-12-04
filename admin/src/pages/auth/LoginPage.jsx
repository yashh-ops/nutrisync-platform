import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Logo } from '../../components/common/Logo.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { applyApiError } from '../../utils/forms.js';
import { loginSchema } from '../../utils/validation.js';

export default function LoginPage() {
  const { login } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  async function onSubmit(values) {
    try {
      await login(values); // PublicOnlyRoute redirects once the admin is set
    } catch (error) {
      applyApiError(error, setError);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Logo />
      <Card className="mt-6 w-full max-w-md p-6 sm:p-8">
        <h1 className="text-xl font-medium text-ink">Admin sign in</h1>
        <p className="mt-1 text-sm text-muted">For NutriSync administrators only.</p>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          {errors.root?.server && (
            <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">
              {errors.root.server.message}
            </p>
          )}
          <Input label="Email" type="email" autoComplete="username" error={errors.email?.message} {...register('email')} />
          <Input label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
          <Button type="submit" className="w-full" loading={isSubmitting}>Sign in</Button>
        </form>
      </Card>
    </main>
  );
}
