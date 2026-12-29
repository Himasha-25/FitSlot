import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useLogin, useAuth } from '../hooks/useAuth'
import { FormField } from '../components/ui/FormField'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'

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
  { email: 'alex@demo.com',  password: 'demo123',  role: 'Member' },
  { email: 'jamie@demo.com', password: 'demo123',  role: 'Member' },
  { email: 'admin@demo.com', password: 'admin123', role: 'Admin'  },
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
      // Welcome toast is fired inside useLogin's onSuccess
      await loginMutation.mutateAsync(data)
      navigate(from, { replace: true })
    } catch {
      setFormError('Incorrect email or password. Please try again.')
    }
  }

  function fillDemo(email: string, password: string) {
    setValue('email', email, { shouldValidate: true })
    setValue('password', password, { shouldValidate: true })
    setFormError(null)
  }

  return (
    <div className="container login-page">
      <div className="row justify-content-center login-page__row">
        <div className="col-12 col-md-10 col-xl-9">
          <header className="auth-login__heading mb-4">
            <span className="auth-login__brand-icon" aria-hidden="true"><i className="bi bi-lightning-charge-fill" /></span>
            <div>
              <span className="auth-login__eyebrow">FitSlot account</span>
              <h1 className="h2 fw-bold mb-1">Login</h1>
              <p className="auth-login__intro mb-0">Welcome back. Sign in to manage your classes and bookings.</p>
            </div>
          </header>
          <div className="auth-login-card card">
            <div className="card-body p-3 p-sm-4">
              <div className="auth-login__content">
                <div className="auth-login__form">

              {formError && (
                <ErrorMessage message={formError} variant="block" />
              )}

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <FormField
                  id="email"
                  label="Email address"
                  type="email"
                  autoComplete="username"
                  error={errors.email?.message}
                  required
                  {...register('email')}
                />

                {/* Password field with show/hide toggle inside an input-group */}
                <FormField
                  id="password"
                  label="Password"
                  error={errors.password?.message}
                  required
                >
                  <div className="input-group">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className={`form-control${errors.password ? ' is-invalid' : ''}`}
                      aria-describedby={errors.password ? 'password-error' : undefined}
                      aria-invalid={errors.password ? true : undefined}
                      {...register('password')}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </FormField>

                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  loading={isSubmitting}
                  disabled={!isValid || isSubmitting}
                  className="mt-2"
                >
                  {isSubmitting ? 'Logging in…' : 'Log in'}
                </Button>
              </form>
                </div>

              {/* Demo accounts — lets the lecturer log in quickly */}
              <section className="login-demo" aria-labelledby="login-demo-heading">
                <div className="login-demo__body">
                  <h2 id="login-demo-heading" className="h6 fw-bold mb-1">Demo accounts</h2>
                  <p className="login-demo__hint small mb-3">
                    These are fake demo accounts. Do not enter real passwords.
                  </p>
                  {DEMO_ACCOUNTS.map((a) => (
                    <div
                      key={a.email}
                      className="login-demo__account d-flex justify-content-between align-items-center gap-2 py-2"
                    >
                      <div className="login-demo__details small">
                        <strong className="login-demo__role">{a.role}</strong>
                        <div className="text-muted">{a.email}</div>
                        <div className="text-muted">pw: {a.password}</div>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="login-demo__button"
                        onClick={() => fillDemo(a.email, a.password)}
                      >
                        Use this account
                      </Button>
                    </div>
                  ))}
                </div>
              </section>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
