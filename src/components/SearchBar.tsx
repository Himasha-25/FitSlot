import { useState, useEffect, useId } from 'react'
import { useDebounce } from '../hooks/useDebounce'

export interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** Accessible label text — rendered visually-hidden, linked via htmlFor */
  label: string
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search…',
  label,
}: SearchBarProps) {
  // Local state keeps the input snappy; debounced value drives the parent callback
  const [local, setLocal] = useState(value)
  const debounced = useDebounce(local)
  const inputId = useId()

  // Fire parent onChange only when debounced value settles
  useEffect(() => {
    onChange(debounced)
  }, [debounced, onChange])

  // Keep local in sync if parent resets value externally (e.g. "Clear filters")
  useEffect(() => {
    setLocal(value)
  }, [value])

  function handleClear() {
    setLocal('')
    onChange('')
  }

  return (
    <div role="search">
      <label htmlFor={inputId} className="visually-hidden">
        {label}
      </label>
      <div className="input-group">
        {/* Decorative search icon */}
        <span className="input-group-text" aria-hidden="true">
          🔍
        </span>
        <input
          id={inputId}
          type="search"
          className="form-control"
          placeholder={placeholder}
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          autoComplete="off"
        />
        {/* Clear button — only visible when there is text */}
        {local && (
          <button
            type="button"
            className="btn btn-outline-secondary"
            aria-label="Clear search"
            onClick={handleClear}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}
