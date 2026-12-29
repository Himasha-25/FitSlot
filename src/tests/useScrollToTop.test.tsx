import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, act } from '@testing-library/react'
import { MemoryRouter, Route, Routes, Link, useLocation } from 'react-router-dom'
import { useScrollToTop } from '../hooks/useScrollToTop'

// Small component that mounts the hook and renders navigation links.
function TestApp() {
  useScrollToTop()
  const location = useLocation()
  return (
    <div>
      <Link to="/page-a">Go A</Link>
      <Link to="/page-b">Go B</Link>
      <Link to="/page-a?q=1">Go A with query</Link>
      <p data-testid="path">{location.pathname}</p>
    </div>
  )
}

function renderApp(initialPath = '/page-a') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="*" element={<TestApp />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('useScrollToTop', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('does NOT call scrollTo on the first render', () => {
    renderApp('/page-a')
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('calls scrollTo once with { top:0, left:0, behavior:"auto" } when pathname changes', async () => {
    const { getByText } = renderApp('/page-a')
    await act(async () => {
      getByText('Go B').click()
    })
    expect(window.scrollTo).toHaveBeenCalledTimes(1)
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'auto' })
  })

  it('does NOT call scrollTo when only the search string changes', async () => {
    const { getByText } = renderApp('/page-a')
    await act(async () => {
      getByText('Go A with query').click()
    })
    // pathname stays /page-a — only search changed
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('does not call scrollTo after unmount', () => {
    const { unmount } = renderApp('/page-a')
    unmount()
    // After unmount the effect cleanup has run; no further calls should occur.
    expect(window.scrollTo).not.toHaveBeenCalled()
  })
})
