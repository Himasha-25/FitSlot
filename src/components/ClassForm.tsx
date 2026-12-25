import { useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField } from './ui/FormField'
import { Button } from './ui/Button'
import { ErrorMessage } from './ui/ErrorMessage'
import { ConfirmDialog } from './ui/ConfirmDialog'
import { createClassFormSchema, type ClassFormValues } from '../utils/classSchema'
import { CLASS_TYPES, CLASS_LEVELS, CLASS_DAYS } from '../utils/classFilters'

export interface ClassFormProps {
  initialValues?: ClassFormValues
  minCapacity: number
  submitLabel: string
  isSubmitting: boolean
  serverError: string | null
  onSubmit: (values: ClassFormValues) => void
  onCancel: () => void
}

const EMPTY_DEFAULTS: ClassFormValues = {
  title: '',
  instructor: '',
  type: '' as ClassFormValues['type'],
  level: '' as ClassFormValues['level'],
  day: '' as ClassFormValues['day'],
  startTime: '',
  durationMinutes: '' as unknown as number,
  capacity: '' as unknown as number,
  location: '',
  description: '',
  imageUrl: '',
}

export function ClassForm({
  initialValues,
  minCapacity,
  submitLabel,
  isSubmitting,
  serverError,
  onSubmit,
  onCancel,
}: ClassFormProps) {
  const [discardOpen, setDiscardOpen] = useState(false)
  const [previewError, setPreviewError] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty, isValid },
  } = useForm<ClassFormValues>({
    resolver: zodResolver(createClassFormSchema(minCapacity)) as Resolver<ClassFormValues>,
    mode: 'onTouched',
    defaultValues: initialValues ?? EMPTY_DEFAULTS,
    shouldFocusError: true,
  })

  const imageUrl = watch('imageUrl')
  const isEditMode = initialValues !== undefined

  // Submit is disabled when: invalid, submitting, or (edit only) nothing changed
  const submitDisabled = !isValid || isSubmitting || (isEditMode && !isDirty)
  const submitHint = isSubmitting
    ? null
    : !isValid
      ? 'Fix the highlighted fields to continue'
      : isEditMode && !isDirty
        ? 'Change something to enable saving'
        : null

  function handleCancel() {
    if (isDirty) {
      setDiscardOpen(true)
    } else {
      onCancel()
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate autoComplete="off">
        <div className="row g-3">

          {/* Title */}
          <div className="col-12 col-md-6">
            <FormField
              id="title"
              label="Title"
              required
              error={errors.title?.message}
              {...register('title')}
            />
          </div>

          {/* Instructor */}
          <div className="col-12 col-md-6">
            <FormField
              id="instructor"
              label="Instructor"
              required
              error={errors.instructor?.message}
              {...register('instructor')}
            />
          </div>

          {/* Type */}
          <div className="col-12 col-md-6">
            <FormField
              as="select"
              id="type"
              label="Type"
              required
              error={errors.type?.message}
              {...register('type')}
            >
              <option value="">Select a type…</option>
              {CLASS_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </FormField>
          </div>

          {/* Level */}
          <div className="col-12 col-md-6">
            <FormField
              as="select"
              id="level"
              label="Level"
              required
              error={errors.level?.message}
              {...register('level')}
            >
              <option value="">Select a level…</option>
              {CLASS_LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </FormField>
          </div>

          {/* Day */}
          <div className="col-12 col-md-6">
            <FormField
              as="select"
              id="day"
              label="Day"
              required
              error={errors.day?.message}
              {...register('day')}
            >
              <option value="">Select a day…</option>
              {CLASS_DAYS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </FormField>
          </div>

          {/* Start time */}
          <div className="col-12 col-md-6">
            <FormField
              id="startTime"
              label="Start time"
              type="time"
              required
              hint="24-hour format, e.g. 07:00"
              error={errors.startTime?.message}
              {...register('startTime')}
            />
          </div>

          {/* Duration */}
          <div className="col-12 col-md-6">
            <FormField
              id="durationMinutes"
              label="Duration (minutes)"
              type="number"
              inputMode="numeric"
              min={15}
              max={180}
              required
              hint="15 to 180 minutes"
              error={errors.durationMinutes?.message}
              {...register('durationMinutes')}
            />
          </div>

          {/* Capacity */}
          <div className="col-12 col-md-6">
            <FormField
              id="capacity"
              label="Capacity"
              type="number"
              inputMode="numeric"
              min={minCapacity}
              max={100}
              required
              hint={`1 to 100 spots${minCapacity > 1 ? ` (min ${minCapacity} — already booked)` : ''}`}
              error={errors.capacity?.message}
              {...register('capacity')}
            />
          </div>

          {/* Location */}
          <div className="col-12 col-md-6">
            <FormField
              id="location"
              label="Location"
              required
              error={errors.location?.message}
              {...register('location')}
            />
          </div>

          {/* Image URL */}
          <div className="col-12">
            <FormField
              id="imageUrl"
              label="Image URL"
              type="url"
              required
              hint="Enter a full image link starting with https://"
              error={errors.imageUrl?.message}
              {...register('imageUrl', {
                onChange: () => setPreviewError(false),
              })}
            />
            {/* Live image preview — hidden when URL is blank, invalid, or fails */}
            {imageUrl && !previewError && (
              <img
                src={imageUrl}
                alt="Preview of the class image"
                className="rounded border mt-1"
                style={{ maxHeight: 160, maxWidth: '100%', objectFit: 'cover' }}
                onError={() => setPreviewError(true)}
              />
            )}
          </div>

          {/* Description */}
          <div className="col-12">
            <FormField
              as="textarea"
              id="description"
              label="Description"
              required
              rows={4}
              hint="20 to 500 characters"
              error={errors.description?.message}
              {...register('description')}
            />
          </div>

        </div>

        {/* Server error */}
        {serverError && (
          <div className="mt-3">
            <ErrorMessage message={serverError} variant="block" />
          </div>
        )}

        {/* Actions */}
        <div className="d-flex align-items-center gap-3 mt-4 flex-wrap">
          <Button
            type="submit"
            variant="primary"
            loading={isSubmitting}
            disabled={submitDisabled}
          >
            {submitLabel}
          </Button>

          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={handleCancel}
          >
            Cancel
          </Button>

          {/* Hint explaining why submit is disabled — visible to all users */}
          {submitHint && (
            <span className="text-muted small" aria-live="polite">
              {submitHint}
            </span>
          )}
        </div>
      </form>

      <ConfirmDialog
        open={discardOpen}
        title="Discard changes?"
        message="Your unsaved changes will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        variant="danger"
        onConfirm={() => { setDiscardOpen(false); onCancel() }}
        onCancel={() => setDiscardOpen(false)}
      />
    </>
  )
}
