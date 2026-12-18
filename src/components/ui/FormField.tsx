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
}

/**
 * forwardRef lets React Hook Form's register() attach its ref when FormField
 * is used without children (the common case).
 */
export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  function FormField(
    { id, label, error, hint, required, children, className = '', ...inputProps },
    ref,
  ) {
    const errorId = `${id}-error`
    const hintId = `${id}-hint`
    const describedBy =
      [error ? errorId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined

    return (
      <div className={`form-field ${className}`.trim()}>
        <label htmlFor={id}>
          {label}
          {required && (
            <>
              {' '}
              <span aria-hidden="true">*</span>
              <span className="sr-only">required</span>
            </>
          )}
        </label>

        {hint && (
          <span id={hintId} className="form-field__hint">
            {hint}
          </span>
        )}

        {children ?? (
          <input
            ref={ref}
            id={id}
            required={required}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            {...inputProps}
          />
        )}

        {error && (
          /* role="alert" announces immediately; aria-live="polite" is redundant
             but kept as a belt-and-braces for older AT */
          <span id={errorId} className="form-field__error" role="alert">
            {error}
          </span>
        )}
      </div>
    )
  },
)
