import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import zxcvbn from 'zxcvbn';
import { Mail, Lock, Eye, EyeOff, User } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '../components/ui/Card';
import { useAuth } from '../contexts';

const STRENGTH_COLORS = [
  'bg-destructive',        // 0 – Weak
  'bg-destructive',        // 1 – Weak
  'bg-orange-500',         // 2 – Fair
  'bg-yellow-500',         // 3 – Good
  'bg-green-500',          // 4 – Strong
] as const;

const STRENGTH_LABELS = [
  'auth.passwordStrength.weak',
  'auth.passwordStrength.weak',
  'auth.passwordStrength.fair',
  'auth.passwordStrength.good',
  'auth.passwordStrength.strong',
] as const;

function PasswordStrengthMeter({ password }: { password: string }) {
  const { t } = useTranslation();
  if (!password) return null;

  const { score } = zxcvbn(password);
  const width = `${((score + 1) / 5) * 100}%`;

  return (
    <div className="space-y-1">
      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${STRENGTH_COLORS[score]}`}
          style={{ width }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {t(STRENGTH_LABELS[score])}
      </p>
    </div>
  );
}

const registerSchema = z
  .object({
    fullName: z.string().min(1, 'auth.errors.nameRequired'),
    email: z.string().email('auth.errors.invalidEmail'),
    password: z
      .string()
      .min(1, 'auth.errors.passwordTooShort')
      .refine((val) => zxcvbn(val).score >= 2, {
        message: 'auth.errors.passwordTooWeak',
      }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.errors.passwordMismatch',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

const MAX_FAILURES = 3;
const COOLDOWN_SECONDS = 15;

export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, signUp } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [failureCount, setFailureCount] = useState(0);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const passwordValue = watch('password', '');

  // Cooldown timer
  useEffect(() => {
    if (cooldownRemaining <= 0) return;
    const timer = setTimeout(() => setCooldownRemaining((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldownRemaining]);

  const startCooldown = useCallback(() => {
    setCooldownRemaining(COOLDOWN_SECONDS);
  }, []);

  // Redirect if already authenticated
  if (user) {
    return <Navigate to="/profile" replace />;
  }

  const isThrottled = cooldownRemaining > 0;

  const onSubmit = async (data: RegisterFormData) => {
    if (isThrottled) return;
    setIsLoading(true);
    setAuthError(null);
    const { error } = await signUp(data.email, data.password, data.fullName);
    if (error) {
      setAuthError(error.message);
      setIsLoading(false);
      const newCount = failureCount + 1;
      setFailureCount(newCount);
      if (newCount >= MAX_FAILURES) {
        startCooldown();
        setFailureCount(0);
      }
    } else {
      setFailureCount(0);
      navigate('/profile');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-12rem)]">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t('auth.signUp')}</CardTitle>
          <CardDescription>
            {t('auth.createAccountDescription')}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            {authError && (
              <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3">
                <p className="text-sm text-destructive">{authError}</p>
              </div>
            )}
            {isThrottled && (
              <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3">
                <p className="text-sm text-destructive">
                  {t('auth.errors.tooManyAttempts', { seconds: cooldownRemaining })}
                </p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="fullName">{t('auth.fullName')}</Label>
              <Input
                id="fullName"
                type="text"
                placeholder={t('auth.fullNamePlaceholder')}
                icon={<User className="h-4 w-4" aria-hidden="true" />}
                error={!!errors.fullName}
                aria-describedby={
                  errors.fullName ? 'fullName-error' : undefined
                }
                {...register('fullName')}
              />
              {errors.fullName && (
                <p id="fullName-error" className="text-sm text-destructive">
                  {t(errors.fullName.message as string)}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.email')}</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                icon={<Mail className="h-4 w-4" aria-hidden="true" />}
                error={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                {...register('email')}
              />
              {errors.email && (
                <p id="email-error" className="text-sm text-destructive">
                  {t(errors.email.message as string)}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  icon={<Lock className="h-4 w-4" aria-hidden="true" />}
                  error={!!errors.password}
                  aria-describedby={
                    errors.password ? 'password-error' : 'password-strength'
                  }
                  className="pr-10"
                  {...register('password')}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <div id="password-strength">
                <PasswordStrengthMeter password={passwordValue} />
              </div>
              {errors.password && (
                <p id="password-error" className="text-sm text-destructive">
                  {t(errors.password.message as string)}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">
                {t('auth.confirmPassword')}
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  icon={<Lock className="h-4 w-4" aria-hidden="true" />}
                  error={!!errors.confirmPassword}
                  aria-describedby={
                    errors.confirmPassword
                      ? 'confirmPassword-error'
                      : undefined
                  }
                  className="pr-10"
                  {...register('confirmPassword')}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword ? 'Hide password' : 'Show password'
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p
                  id="confirmPassword-error"
                  className="text-sm text-destructive"
                >
                  {t(errors.confirmPassword.message as string)}
                </p>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex-col space-y-4">
            <Button type="submit" className="w-full" loading={isLoading} disabled={isThrottled}>
              {t('auth.signUp')}
            </Button>
            <p className="text-sm text-muted-foreground text-center">
              {t('auth.hasAccount')}{' '}
              <Link
                to="/login"
                className="text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
              >
                {t('auth.signIn')}
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
