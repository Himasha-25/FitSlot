import React, {
  forwardRef,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  type ReactNode,
} from 'react'

type BaseProps = {
  id: string
  label: string
  error?: string
  hint?: string
  required?: boolean
  children?: ReactNode
  className?: string
}

type AsInput    = BaseProps & InputHTMLAttributes<HTMLInputElement>    & { as?: 'input' }
type AsSelect   = BaseProps & SelectHTMLAttributes<HTMLSelectElement>  & { as: 'select' }
type AsTextarea = BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement> & { as: 'textarea' }

export type FormFieldProps = AsInput | AsSelect | AsTextarea

/**
 * forwardRef lets React Hook Form's register() attach its ref.
 * Supports input (default), select, and textarea via the `as` prop.
 */
export const FormField = forwardRef<
  HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  FormFieldProps
>(
  function FormField(
    { id, label, error, hint, required, children, className = '', as: Tag = 'input', ...rest },
    ref,
  ) {
    const errorId = `${id}-error`
    const hintId  = `${id}-hint`
    const describedBy =
      [error ? errorId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined

    const controlClass = [
      Tag === 'select' ? 'form-select' : 'form-control',
      error ? 'is-invalid' : '',
    ]
      .filter(Boolean)
      .join(' ')

    function renderControl() {
      const shared = {
        id,
        required,
        className: controlClass,
        'aria-describedby': describedBy,
        'aria-invalid': error ? (true as const) : undefined,
      }
      if (Tag === 'select') {
        return (
          <select
            ref={ref as React.Ref<HTMLSelectElement>}
            {...shared}
            {...(rest as SelectHTMLAttributes<HTMLSelectElement>)}
          >
            {children}
          </select>
        )
      }
      if (Tag === 'textarea') {
        return (
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            {...shared}
            {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          >
            {children}
          </textarea>
        )
      }
      return (
        <input
          ref={ref as React.Ref<HTMLInputElement>}
          {...shared}
          {...(rest as InputHTMLAttributes<HTMLInputElement>)}
        />
      )
    }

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

        {renderControl()}

        {error && (
          <div id={errorId} className="invalid-feedback d-block" role="alert">
            {error}
          </div>
        )}
      </div>
    )
  },
)
