import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

export interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string
  hint?: string
  /** When children are provided they replace the default <input> — use for
   *  custom controls (e.g. password + show/hide toggle). RHF register spread
   *  still works on the child element directly. */
  children?: ReactNode
  /** Pass 'select' to render a <select> instead of <input> */
  as?: 'input' | 'select'
}

/**
 * forwardRef lets React Hook Form's register() attach its ref when FormField
 * is used without children (the common case).
 */
export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  function FormField(
    { id, label, error, hint, required, children, className = '', as: Tag = 'input', ...inputProps },
    ref,
  ) {
    const errorId = `${id}-error`
    const hintId  = `${id}-hint`
    const describedBy =
      [error ? errorId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined

    const inputClass = [
      Tag === 'select' ? 'form-select' : 'form-control',
      error ? 'is-invalid' : '',
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <div className={`mb-3 ${className}`.trim()}>
        <label htmlFor={id} className="form-label fw-semibold">
          {label}
          {required && (
            <>
              {' '}
              <span aria-hidden="true">*</span>
              <span className="visually-hidden">required</span>
            </>
          )}
        </label>

        {hint && (
          <div id={hintId} className="form-text mb-1">
            {hint}
          </div>
        )}

        {children ?? (
          <input
            ref={ref}
            id={id}
            required={required}
            className={inputClass}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            {...inputProps}
          />
        )}

        {error && (
          <div id={errorId} className="invalid-feedback d-block" role="alert">
            {error}
          </div>
        )}
      </div>
    )
  },
)
