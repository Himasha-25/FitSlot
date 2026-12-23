import { useState, useEffect, useRef, useId } from 'react'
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
  const [local, setLocal] = useState(value)
  const debounced = useDebounce(local)
  const inputId = useId()

  // Store onChange in a ref so the debounce effect below never needs it as a
  // dependency. A ref is always current without being a reactive value, which
  // avoids the infinite loop caused by a new inline function on every render.
  const onChangeRef = useRef(onChange)
  useEffect(() => { onChangeRef.current = onChange })

  // Fire parent callback only when the debounced value settles AND it differs
  // from the current controlled value — prevents a stale debounced call from
  // re-triggering the parent after "Clear filters" resets value to ''.
  useEffect(() => {
    if (debounced === value) return
    onChangeRef.current(debounced)
    // `value` is intentionally omitted: we only want to react to debounced
    // settling, not to external resets (those are handled by the sync effect).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  // Sync local input when the parent resets value externally (e.g. "Clear filters").
  // Guarded so it never calls onChange — it is a one-way sync from prop → local.
  useEffect(() => {
    setLocal(value)
  }, [value])

  function handleClear() {
    setLocal('')
    onChangeRef.current('')
  }

  return (
    <div role="search">
      <label htmlFor={inputId} className="visually-hidden">
        {label}
      </label>
      <div className="input-group">
        <span className="input-group-text" aria-hidden="true">
          <i className="bi bi-search" />
        </span>
        <input
          id={inputId}
          type="search"
          className="form-control no-native-clear"
          placeholder={placeholder}
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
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
