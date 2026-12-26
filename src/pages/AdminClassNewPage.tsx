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
    <div className="container-lg py-3">
      <Link to="/admin/classes" className="btn btn-link ps-0 mb-2">
        <i className="bi bi-arrow-left me-1" aria-hidden="true" />
        Back to classes
      </Link>

      <h1 className="mb-4">Add a class</h1>

      <ClassForm
        minCapacity={1}
        submitLabel="Create class"
        isSubmitting={createMutation.isPending}
        serverError={serverError}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/admin/classes')}
      />
    </div>
  )
}

function friendlyError(err: unknown): string {
  if (err instanceof ClassNotFoundError) return 'Class not found.'
  if (err instanceof Error) return err.message
  return 'Something went wrong. Please try again.'
}
