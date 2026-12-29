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
    : !isEditMode && !isDirty
      ? 'Fill in all required fields to continue'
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
      <form className="class-form" onSubmit={handleSubmit(onSubmit)} noValidate autoComplete="off">
        <div className="class-form__layout">
          <section className="class-form__section" aria-labelledby="class-details-heading">
            <div className="class-form__section-heading">
              <span className="class-form__section-icon" aria-hidden="true"><i className="bi bi-card-text" /></span>
              <div>
                <h2 id="class-details-heading">Class details</h2>
                <p>Give the class a clear name and choose who it is for.</p>
              </div>
            </div>
            <div className="row g-3">
          <div className="col-12 col-md-6">
            <FormField
              id="title"
              label="Title"
              placeholder="e.g. Morning Flow Yoga"
              required
              error={errors.title?.message}
              {...register('title')}
            />
          </div>
          <div className="col-12 col-md-6">
            <FormField
              id="instructor"
              label="Instructor"
              placeholder="e.g. Alex Morgan"
              required
              error={errors.instructor?.message}
              {...register('instructor')}
            />
          </div>

          {/* Type and level belong with the class description and audience. */}
          <div className="col-12 col-md-6">
            <FormField
              as="select"
              id="type"
              label="Type"
              required
              error={errors.type?.message}
              {...register('type')}
            >
              <option value="" disabled>Select a type…</option>
              {CLASS_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </FormField>
          </div>
          <div className="col-12 col-md-6">
            <FormField
              as="select"
              id="level"
              label="Level"
              required
              error={errors.level?.message}
              {...register('level')}
            >
              <option value="" disabled>Select a level…</option>
              {CLASS_LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </FormField>
          </div>
            </div>
          </section>

          <section className="class-form__section" aria-labelledby="class-schedule-heading">
            <div className="class-form__section-heading">
              <span className="class-form__section-icon" aria-hidden="true"><i className="bi bi-calendar-week" /></span>
              <div>
                <h2 id="class-schedule-heading">Schedule and capacity</h2>
                <p>Set when it runs and how many members can join.</p>
              </div>
            </div>
            <div className="row g-3">
          <div className="col-12 col-md-6">
            <FormField
              as="select"
              id="day"
              label="Day"
              required
              error={errors.day?.message}
              {...register('day')}
            >
              <option value="" disabled>Select a day…</option>
              {CLASS_DAYS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </FormField>
          </div>

          {/* Keep time and capacity together so scheduling can be checked at a glance. */}
          <div className="col-12 col-md-6">
            <FormField
              id="startTime"
              label="Start time"
              type="time"
              required
              hint="Choose the start time"
              error={errors.startTime?.message}
              {...register('startTime')}
            />
          </div>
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
            </div>
          </section>

          <section className="class-form__section class-form__section--wide" aria-labelledby="class-venue-heading">
            <div className="class-form__section-heading">
              <span className="class-form__section-icon" aria-hidden="true"><i className="bi bi-geo-alt" /></span>
              <div>
                <h2 id="class-venue-heading">Location and image</h2>
                <p>Help members recognize the venue and class at a glance.</p>
              </div>
            </div>
            <div className="row g-3">
          <div className="col-12 col-md-6">
            <FormField
              id="location"
              label="Location"
              placeholder="e.g. Studio A"
              required
              error={errors.location?.message}
              {...register('location')}
            />
          </div>
          <div className="col-12 col-md-6">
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
            {imageUrl && !previewError && (
              <img
                src={imageUrl}
                alt="Preview of the class image"
                className="class-form__image-preview mt-2"
                onError={() => setPreviewError(true)}
              />
            )}
            {imageUrl && previewError && (
              <p className="class-form__preview-error mb-0 mt-2" role="status">
                <i className="bi bi-exclamation-circle me-1" aria-hidden="true" />
                Preview unavailable. Check the image link.
              </p>
            )}
          </div>
            </div>
          </section>
        </div>

        <section className="class-form__section class-form__section--wide class-form__description" aria-labelledby="class-description-heading">
          <div className="class-form__section-heading">
            <span className="class-form__section-icon" aria-hidden="true"><i className="bi bi-chat-left-text" /></span>
            <div>
              <h2 id="class-description-heading">Class description</h2>
              <p>Share what members can expect from this session.</p>
            </div>
          </div>
          <div className="row g-3">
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
        </section>

        {/* Server error */}
        {serverError && (
          <div className="mt-3">
            <ErrorMessage message={serverError} variant="block" />
          </div>
        )}

        {/* Actions */}
        <div className="class-form__actions d-flex align-items-center gap-3 mt-4 flex-wrap">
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

          {/* Hint explaining why submit is disabled — always in DOM for aria-live */}
          <span className="text-muted small" aria-live="polite">
            {submitHint ?? ''}
          </span>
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
