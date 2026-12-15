import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useLogin, useAuth } from '../hooks/useAuth'
import { FormField } from '../components/ui/FormField'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import styles from '../styles/LoginPage.module.css'

const schema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
})

type LoginFields = z.infer<typeof schema>

const DEMO_ACCOUNTS = [
  { email: 'alex@demo.com', password: 'demo123', role: 'Member' },
  { email: 'jamie@demo.com', password: 'demo123', role: 'Member' },
  { email: 'admin@demo.com', password: 'admin123', role: 'Admin' },
]

export default function LoginPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const loginMutation = useLogin()

  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting, isValid },
  } = useForm<LoginFields>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
  })

  // Redirect already-authenticated users away from /login
  if (isAuthenticated()) {
    const from = (location.state as { from?: string })?.from ?? '/'
    return <Navigate to={from} replace />
  }

  const from = (location.state as { from?: string })?.from ?? '/'

  async function onSubmit(data: LoginFields) {
    setFormError(null)
    try {
      await loginMutation.mutateAsync(data)
      navigate(from, { replace: true })
    } catch {
      // useLogin's onError fires a toast; we also show inline error
      setFormError('Incorrect email or password. Please try again.')
    }
  }

  function fillDemo(email: string, password: string) {
    setValue('email', email, { shouldValidate: true })
    setValue('password', password, { shouldValidate: true })
    setFormError(null)
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1>Login</h1>

        {formError && <ErrorMessage message={formError} />}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormField
            id="email"
            label="Email address"
            type="email"
            autoComplete="username"
            error={errors.email?.message}
            {...register('email')}
          />

          {/* Password field needs a show/hide toggle, so we wrap it manually */}
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <div className={styles.passwordWrapper}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                aria-describedby={errors.password ? 'password-error' : undefined}
                aria-invalid={errors.password ? true : undefined}
                {...register('password')}
              />
              <button
                type="button"
                className={styles.showToggle}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && (
              <span id="password-error" className="form-field__error" role="alert">
                {errors.password.message}
              </span>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            className={styles.submitBtn}
            loading={isSubmitting}
            disabled={!isValid || isSubmitting}
          >
            {isSubmitting ? 'Logging in…' : 'Log in'}
          </Button>
        </form>

        {/* Demo accounts — lets the lecturer log in quickly */}
        <div className={styles.demoBox}>
          <h2>Demo accounts</h2>
          <p className={styles.demoNote}>
            These are fake demo accounts. Do not enter real passwords.
          </p>
          {DEMO_ACCOUNTS.map((a) => (
            <div key={a.email} className={styles.demoAccount}>
              <div className={styles.demoCredentials}>
                <strong>{a.role}</strong>
                <span>{a.email}</span>
                <span>pw: {a.password}</span>
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => fillDemo(a.email, a.password)}
              >
                Use this account
              </Button>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
