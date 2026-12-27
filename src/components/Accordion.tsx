import { type ReactNode, useId, useRef, useState } from 'react'

export interface AccordionItem {
  id: string
  title: string
  content: ReactNode
}

export interface AccordionProps {
  items: AccordionItem[]
  allowMultiple?: boolean
  defaultOpenId?: string
}

export function Accordion({ items, allowMultiple = false, defaultOpenId }: AccordionProps) {
  const uid = useId()
  const [open, setOpen] = useState<Set<string>>(
    () => new Set(defaultOpenId ? [defaultOpenId] : []),
  )
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  function toggle(id: string) {
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        if (!allowMultiple) next.clear()
        next.add(id)
      }
      return next
    })
  }

  function handleKeyDown(e: React.KeyboardEvent, index: number) {
    const last = items.length - 1
    let target = -1
    if (e.key === 'ArrowDown') target = index < last ? index + 1 : 0
    else if (e.key === 'ArrowUp') target = index > 0 ? index - 1 : last
    else if (e.key === 'Home') target = 0
    else if (e.key === 'End') target = last
    if (target !== -1) {
      e.preventDefault()
      buttonRefs.current[target]?.focus()
    }
  }

  return (
    <div className="accordion">
      {items.map((item, i) => {
        const isOpen = open.has(item.id)
        const headingId = `${uid}-h-${item.id}`
        const panelId = `${uid}-p-${item.id}`
        return (
          <div key={item.id} className="accordion-item">
            <h3 className="accordion-header" id={headingId}>
              <button
                ref={(el) => { buttonRefs.current[i] = el }}
                type="button"
                className={`accordion-button${isOpen ? '' : ' collapsed'}`}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                style={{ minHeight: 44 }}
              >
                {item.title}
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={headingId}
              hidden={!isOpen}
            >
              <div className="accordion-body">{item.content}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
