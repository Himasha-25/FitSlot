import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCreateClass } from '../hooks/useClasses'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'
import { ClassForm } from '../components/ClassForm'
import { ClassNotFoundError } from '../services/bookingErrors'
import type { ClassFormValues } from '../utils/classSchema'
import type { FitnessClass } from '../types'

export default function AdminClassNewPage() {
  useDocumentTitle('Add class | FitSlot')

  const navigate = useNavigate()
  const createMutation = useCreateClass()
  const { success } = useToast()
  const [serverError, setServerError] = useState<string | null>(null)

  async function handleSubmit(values: ClassFormValues) {
    setServerError(null)
    const payload: Omit<FitnessClass, 'id'> = {
      ...values,
      type:     values.type  as FitnessClass['type'],
      level:    values.level as FitnessClass['level'],
      day:      values.day   as FitnessClass['day'],
      enrolled: 0,
      status:   'active',
    }
    try {
      const created = await createMutation.mutateAsync(payload)
      success(`${created.title} has been created.`)
      navigate('/admin/classes')
    } catch (err) {
      setServerError(friendlyError(err))
    }
  }

  return (
    <div className="admin-class-page container-xl py-4">
      <Link to="/admin/classes" className="admin-class-page__back btn btn-link ps-0 mb-3">
        <i className="bi bi-arrow-left me-1" aria-hidden="true" />
        Back to classes
      </Link>

      <header className="admin-class-page__heading mb-4">
        <span className="admin-class-page__icon" aria-hidden="true"><i className="bi bi-plus-lg" /></span>
        <div>
          <h1 className="mb-1">Add a class</h1>
          <p className="mb-0">Create a class listing members can understand and book with confidence.</p>
        </div>
      </header>

      <div className="admin-class-page__form-panel">
        <ClassForm
          minCapacity={1}
          submitLabel="Create class"
          isSubmitting={createMutation.isPending}
          serverError={serverError}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/classes')}
        />
      </div>
    </div>
  )
}

function friendlyError(err: unknown): string {
  if (err instanceof ClassNotFoundError) return 'Class not found.'
  if (err instanceof Error) return err.message
  return 'Something went wrong. Please try again.'
}
