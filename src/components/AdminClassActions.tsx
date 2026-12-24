import { Link } from 'react-router-dom'
import { Button } from './ui/Button'
import type { FitnessClass } from '../types'

export interface AdminClassActionsProps {
  gymClass: FitnessClass
  onDelete: (gymClass: FitnessClass) => void
}

/**
 * Edit and Delete buttons shared between the desktop table row and the mobile
 * card view. Keeping them in one place ensures aria-labels and routes stay in sync.
 */
export function AdminClassActions({ gymClass, onDelete }: AdminClassActionsProps) {
  const { id, title } = gymClass

  return (
    <>
      <Link
        to={`/admin/classes/${id}/edit`}
        className="btn btn-sm btn-outline-primary"
        aria-label={`Edit ${title}`}
      >
        <i className="bi bi-pencil me-1" aria-hidden="true" />
        Edit
      </Link>
      <Button
        variant="outline-danger"
        size="sm"
        aria-label={`Delete ${title}`}
        onClick={() => onDelete(gymClass)}
      >
        <i className="bi bi-trash me-1" aria-hidden="true" />
        Delete
      </Button>
    </>
  )
}
