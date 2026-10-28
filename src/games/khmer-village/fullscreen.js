const UNAVAILABLE = 'Browser នេះមិនអាចប្រើពេញអេក្រង់បានទេ។ សូមជ្រើស «ពង្រីកផ្ទៃលេង»។'
const REJECTED = 'មិនអាចចូលពេញអេក្រង់បានទេ។ អាចសាកម្ដងទៀត ឬជ្រើស «ពង្រីកផ្ទៃលេង»។'

/** Owns display mode and browser resources, never gameplay or save state. */
export function createFullscreenController({ element, document: doc = globalThis.document, window: win = globalThis.window, onChange = () => {}, onTransition = () => {} }) {
  let disposed = false
  let pending = false
  let mode = element && doc?.fullscreenElement === element ? 'native' : 'inline'
  let error = ''
  let restoreScroll = null
  let scrollFrame = null
  let pendingScroll = null
  let entryScroll = null
  let operation = 0
  let escapeHeld = false
  let escapeGuardUntil = 0
  const now = () => win?.performance?.now?.() ?? Date.now()
  const nativeAvailable = () => !!element && typeof element.requestFullscreen === 'function' && typeof doc?.exitFullscreen === 'function' && doc.fullscreenEnabled !== false
  const getState = () => ({ mode, pending, nativeAvailable: nativeAvailable(), error })
  const publish = () => { if (!disposed) onChange(getState()) }
  const notify = reason => { if (!disposed) onTransition({ ...getState(), reason }) }

  function lockScroll() {
    if (restoreScroll || !doc?.body?.style || !doc?.documentElement?.style) return
    // An immediate re-entry must keep the original position, before the exit frame runs.
    const { x, y } = pendingScroll || entryScroll || { x: win?.scrollX || 0, y: win?.scrollY || 0 }
    cancelScrollFrame()
    const saved = []
    const set = (node, property, value) => {
      saved.push([node, property, node.style.getPropertyValue(property), node.style.getPropertyPriority(property)])
      node.style.setProperty(property, value)
    }
    set(doc.documentElement, 'overflow', 'hidden')
    set(doc.documentElement, 'overscroll-behavior', 'none')
    set(doc.body, 'overflow', 'hidden')
    set(doc.body, 'position', 'fixed')
    set(doc.body, 'top', `${-y}px`)
    set(doc.body, 'left', `${-x}px`)
    set(doc.body, 'width', '100%')
    restoreScroll = () => {
      for (const [node, property, value, priority] of saved) {
        if (value) node.style.setProperty(property, value, priority)
        else node.style.removeProperty(property)
      }
      if (disposed || typeof win?.requestAnimationFrame !== 'function') restorePosition(x, y)
      else {
        pendingScroll = { x, y }
        // React must remove the fixed wrapper before the document can accept the old scrollY.
        scrollFrame = win.requestAnimationFrame(() => {
          scrollFrame = null
          pendingScroll = null
          if (!disposed && mode === 'inline') restorePosition(x, y)
        })
      }
    }
  }
  function restorePosition(x, y) {
    const style = doc.documentElement.style
    const behavior = style.getPropertyValue('scroll-behavior')
    const priority = style.getPropertyPriority('scroll-behavior')
    style.setProperty('scroll-behavior', 'auto', 'important')
    win?.scrollTo?.(x, y)
    if (behavior) style.setProperty('scroll-behavior', behavior, priority)
    else style.removeProperty('scroll-behavior')
  }
  function cancelScrollFrame() {
    if (scrollFrame !== null) win?.cancelAnimationFrame?.(scrollFrame)
    scrollFrame = null
    pendingScroll = null
  }
  function unlockScroll() {
    const restore = restoreScroll
    restoreScroll = null
    restore?.()
  }
  function setMode(next, reason = 'change') {
    if (next === mode) return
    mode = next
    error = ''
    if (mode === 'inline') unlockScroll()
    else lockScroll()
    escapeGuardUntil = now() + 350
    publish()
    notify(reason)
  }
  // Cleanup never exits fullscreen belonging to another element.
  async function exitOwnedNative() {
    if (doc?.fullscreenElement !== element || typeof doc?.exitFullscreen !== 'function') return true
    try { await doc.exitFullscreen(); return true } catch { return false }
  }
  function fullscreenChanged() {
    if (disposed) return
    if (doc.fullscreenElement === element) setMode('native')
    else if (mode === 'native') setMode('inline')
    publish()
  }

  async function enterNative() {
    if (disposed || pending || mode !== 'inline') return false
    error = ''
    if (!nativeAvailable()) { error = UNAVAILABLE; publish(); notify('unavailable'); return false }
    if (doc.fullscreenElement && doc.fullscreenElement !== element) { error = REJECTED; publish(); return false }
    const ticket = ++operation
    // Native entry can scroll the document before fullscreenchange is dispatched.
    entryScroll = pendingScroll || { x: win?.scrollX || 0, y: win?.scrollY || 0 }
    pending = true
    publish()
    notify('enter-start')
    try {
      // Invoke synchronously in the button handler to preserve transient user activation.
      await element.requestFullscreen()
      if (disposed || ticket !== operation) { await exitOwnedNative(); return false }
      fullscreenChanged()
      if (doc.fullscreenElement !== element) error = REJECTED
      return doc.fullscreenElement === element
    } catch {
      if (!disposed && ticket === operation) error = REJECTED
      return false
    } finally {
      entryScroll = null
      if (!disposed) { pending = false; publish(); notify('enter-settled') }
    }
  }
  function enterExpanded() {
    if (disposed || pending || mode !== 'inline' || doc?.fullscreenElement) return false
    error = ''
    notify('enter-start')
    setMode('expanded')
    notify('enter-settled')
    return true
  }
  async function exit() {
    if (disposed) return false
    if (pending && mode === 'inline') {
      operation++ // A late grant must be exited by the pending request's continuation.
      notify('exit-start')
      return true
    }
    if (pending) return false
    error = ''
    notify('exit-start')
    if (mode === 'expanded') { setMode('inline'); notify('exit-settled'); return true }
    if (doc?.fullscreenElement !== element) { setMode('inline'); publish(); notify('exit-settled'); return true }
    pending = true
    publish()
    const exited = await exitOwnedNative()
    if (disposed) return exited
    pending = false
    fullscreenChanged()
    if (!exited && doc?.fullscreenElement === element) error = 'មិនអាចចាកចេញដោយប៊ូតុងបានទេ។ សូមប្រើ Escape ឬប៊ូតុងរបស់ Browser។'
    publish()
    notify('exit-settled')
    return exited
  }
  function keydown(event) {
    if (event.key !== 'Escape' || disposed) return
    const native = doc?.fullscreenElement === element
    if (!native && mode !== 'expanded' && !pending && !escapeHeld && now() >= escapeGuardUntil) return
    escapeHeld = true
    event.stopImmediatePropagation()
    // Let the browser's native Escape behavior work; fallback has no browser default to preserve.
    if (!native) event.preventDefault()
    if (!event.repeat && (native || mode === 'expanded' || pending)) void exit()
  }
  function keyup(event) {
    if (event.key !== 'Escape' || disposed) return
    if (!escapeHeld && now() >= escapeGuardUntil && mode === 'inline') return
    event.stopImmediatePropagation()
    escapeHeld = false
  }
  function destroy() {
    if (disposed) return
    disposed = true
    operation++
    entryScroll = null
    cancelScrollFrame()
    doc?.removeEventListener('fullscreenchange', fullscreenChanged)
    win?.removeEventListener('keydown', keydown, true)
    win?.removeEventListener('keyup', keyup, true)
    unlockScroll()
    void exitOwnedNative()
  }
  doc?.addEventListener('fullscreenchange', fullscreenChanged)
  win?.addEventListener('keydown', keydown, true)
  win?.addEventListener('keyup', keyup, true)
  if (mode === 'native') lockScroll()
  publish()
  return { enterNative, enterExpanded, exit, toggleNative: () => mode === 'inline' ? enterNative() : exit(), destroy, getState }
}
