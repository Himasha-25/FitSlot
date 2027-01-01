import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { useBackgroundStore } from '../store/backgroundStore'

// Reset store state between tests
function resetStore(animated: boolean) {
  useBackgroundStore.setState({ animated, _userChose: false })
}

describe('backgroundStore', () => {
  beforeEach(() => {
    localStorage.clear()
    resetStore(true)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('toggleAnimated flips animated from true to false', () => {
    resetStore(true)
    useBackgroundStore.getState().toggleAnimated()
    expect(useBackgroundStore.getState().animated).toBe(false)
  })

  it('toggleAnimated flips animated from false to true', () => {
    resetStore(false)
    useBackgroundStore.getState().toggleAnimated()
    expect(useBackgroundStore.getState().animated).toBe(true)
  })

  it('toggleAnimated saves "off" to localStorage when turning off', () => {
    resetStore(true)
    useBackgroundStore.getState().toggleAnimated()
    expect(localStorage.getItem('fitslot-bg-motion')).toBe('off')
  })

  it('toggleAnimated saves "on" to localStorage when turning on', () => {
    resetStore(false)
    useBackgroundStore.getState().toggleAnimated()
    expect(localStorage.getItem('fitslot-bg-motion')).toBe('on')
  })

  it('setAnimated(false) sets animated to false and saves "off"', () => {
    resetStore(true)
    useBackgroundStore.getState().setAnimated(false)
    expect(useBackgroundStore.getState().animated).toBe(false)
    expect(localStorage.getItem('fitslot-bg-motion')).toBe('off')
  })

  it('setAnimated(true) sets animated to true and saves "on"', () => {
    resetStore(false)
    useBackgroundStore.getState().setAnimated(true)
    expect(useBackgroundStore.getState().animated).toBe(true)
    expect(localStorage.getItem('fitslot-bg-motion')).toBe('on')
  })

  it('a throwing localStorage does not crash toggleAnimated', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    resetStore(true)
    expect(() => useBackgroundStore.getState().toggleAnimated()).not.toThrow()
    expect(useBackgroundStore.getState().animated).toBe(false)
  })

  it('a throwing localStorage does not crash setAnimated', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    resetStore(true)
    expect(() => useBackgroundStore.getState().setAnimated(false)).not.toThrow()
    expect(useBackgroundStore.getState().animated).toBe(false)
  })
})
