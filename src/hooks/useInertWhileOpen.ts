import { useEffect } from 'react'

/**
 * Sets the `inert` DOM property on the page landmarks behind the mobile menu
 * (RefreshBanner, <main>, <footer>) while `active` is true.
 * Uses DOM property assignment so it works regardless of JSX type support.
 */
export function useInertWhileOpen(active: boolean): void {
  useEffect(() => {
    if (!active) return

    const targets = [
      document.querySelector<HTMLElement>('[data-refresh-banner]'),
      document.querySelector<HTMLElement>('main'),
      document.querySelector<HTMLElement>('footer'),
    ].filter((el): el is HTMLElement => el !== null)

    // Save previous values and apply inert via attribute (works in jsdom and real browsers)
    const prev = targets.map((el) => el.hasAttribute('inert'))
    targets.forEach((el) => { el.setAttribute('inert', '') })

    return () => {
      targets.forEach((el, i) => {
        if (prev[i]) el.setAttribute('inert', '')
        else el.removeAttribute('inert')
      })
    }
  }, [active])
}
