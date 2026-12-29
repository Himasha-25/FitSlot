import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useClass, useUpdateClass } from '../hooks/useClasses'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'
import { ClassForm } from '../components/ClassForm'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { ClassNotFoundError } from '../services/bookingErrors'
import type { ClassFormValues } from '../utils/classSchema'
import type { FitnessClass } from '../types'

export default function AdminClassEditPage() {
  const { id = '' } = useParams<{ id: string }>()
  const { data: cls, isLoading, isError, error, refetch } = useClass(id)
  const updateMutation = useUpdateClass()
  const navigate = useNavigate()
  const { success } = useToast()
  const [serverError, setServerError] = useState<string | null>(null)

  // Dynamic title — falls back while loading
  useDocumentTitle(cls ? `Edit ${cls.title} | FitSlot` : 'Edit class | FitSlot')

  if (isLoading) return <LoadingSpinner label="Loading class…" />

  if (isError) {
    if (error instanceof ClassNotFoundError) {
      return (
        <EmptyState
          title="Class not found"
          message="This class may have been deleted."
          actionLabel="Back to classes"
          onAction={() => navigate('/admin/classes')}
          icon="bi-exclamation-circle"
        />
      )
    }
    return (
      <ErrorMessage
        message="Failed to load class. Please try again."
        variant="block"
        onRetry={() => refetch()}
      />
    )
  }

  if (!cls) return null

  const initialValues: ClassFormValues = {
    title:           cls.title,
    instructor:      cls.instructor,
    type:            cls.type,
    level:           cls.level,
    day:             cls.day,
    startTime:       cls.startTime,
    durationMinutes: cls.durationMinutes,
    capacity:        cls.capacity,
    location:        cls.location,
    description:     cls.description,
    imageUrl:        cls.imageUrl,
  }

  async function handleSubmit(values: ClassFormValues) {
    setServerError(null)
    const payload: Partial<Omit<FitnessClass, 'id'>> = {
      ...values,
      type:  values.type  as FitnessClass['type'],
      level: values.level as FitnessClass['level'],
      day:   values.day   as FitnessClass['day'],
    }
    try {
      const updated = await updateMutation.mutateAsync({ id, data: payload })
      success(`${updated.title} has been updated.`)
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
        <span className="admin-class-page__icon" aria-hidden="true"><i className="bi bi-pencil-square" /></span>
        <div>
          <h1 className="mb-1">Edit class</h1>
          <p className="mb-0">Update the schedule and details for {cls.title}.</p>
        </div>
      </header>

      {/*
        key={id} ensures the form remounts with fresh defaultValues if the
        user navigates directly between two edit pages without going via the list.
      */}
      <div className="admin-class-page__form-panel">
        <ClassForm
          key={id}
          initialValues={initialValues}
          minCapacity={cls.enrolled}
          submitLabel="Save changes"
          isSubmitting={updateMutation.isPending}
          serverError={serverError}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/classes')}
        />
      </div>
    </div>
  )
}

function friendlyError(err: unknown): string {
  if (err instanceof ClassNotFoundError) return 'This class could not be found. It may have been deleted.'
  if (err instanceof Error) return err.message
  return 'Something went wrong. Please try again.'
}
