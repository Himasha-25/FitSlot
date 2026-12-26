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
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="card shadow-sm mt-5">
            <div className="card-body p-4">
              <h1 className="h3 mb-4">Login</h1>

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

              {/* Demo accounts — lets the lecturer log in quickly */}
              <div className="card bg-light border-0 mt-3">
                <div className="card-body">
                  <h2 className="h6 mb-1">Demo accounts</h2>
                  <p className="text-muted small mb-3">
                    These are fake demo accounts. Do not enter real passwords.
                  </p>
                  {DEMO_ACCOUNTS.map((a) => (
                    <div
                      key={a.email}
                      className="d-flex justify-content-between align-items-center py-2 border-bottom"
                    >
                      <div className="small">
                        <strong>{a.role}</strong>
                        <div className="text-muted">{a.email}</div>
                        <div className="text-muted">pw: {a.password}</div>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => fillDemo(a.email, a.password)}
                      >
                        Use this account
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
