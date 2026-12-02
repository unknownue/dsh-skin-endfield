/**
 * Reveal-on-demand for the sidebar column's scrollbar.
 *
 * The decor layer re-enables the bar the shell keeps hidden on this viewport
 * (section 9a), but a strip that is painted at rest competes with the column's
 * own rows: a rail of workspaces does not need a permanent grey stripe. This
 * module keeps the BAR -- the geometry, the reserved track, the hit target --
 * and makes only its ink conditional:
 *
 *   - the pointer is on the bar's strip. It is the whole strip, not the thumb:
 *     the thumb is transparent at rest, so it cannot also be the only hit
 *     target, or the first hover would have to land on an invisible 5px box at
 *     an unknown y;
 *   - the column, or the session list inside it, is scrolling -- and for one
 *     linger window after the last scroll event, so the thumb does not blink
 *     out from under a wheel gesture that pauses between notches.
 *
 * The shell already does something similar to the whole column (`.quietBars`,
 * pointer-in-column, 2000ms linger). This is the narrower reading: the bar
 * answers the pointer that is already on it, plus motion.
 *
 * Both states are attributes on the viewport element itself, because that is
 * the element the decor rule keys on, and because React replaces it when the
 * sidebar collapses or expands -- so the element is re-resolved per event
 * instead of being captured. The listeners sit on the document: scroll does not
 * bubble, and the column's inner scrollers must reach the same viewport.
 */

/** The shell's own hook for the expanded sidebar viewport (SidebarRoot.tsx). */
const VIEWPORT_SELECTOR = '[data-sidebar-scrollport]'
/** Set while the pointer is on the bar strip. The decor sheet keys the thumb on it. */
const HOVER_ATTRIBUTE = 'data-endfield-bar-hover'
/** Set while the column or its list is scrolling; removed after the linger. */
const SCROLL_ATTRIBUTE = 'data-endfield-scrolling'
/** How long the thumb stays drawn after the last scroll event. */
const SCROLL_LINGER_MS = 800
/**
 * Width of the hover strip, from the viewport's right edge inwards.
 *
 * Wider than the bar itself on purpose: the session list is inset from the
 * column's edge (its own 5px bar sits about 6px inside), so an exactly-5px
 * target would make the list's bar hover-unreachable, and the strip also has to
 * absorb the couple of pixels between the viewport's edge and the column's.
 */
const HOVER_STRIP_PX = 12
/** Slack outside the strip, so the edge itself and a 1-2px overshoot still count. */
const HOVER_SLOP_PX = 3
/**
 * Floor between two lookups of the viewport while the sidebar is collapsed.
 *
 * The rail has no `data-sidebar-scrollport`, so a naive controller would run one
 * document-wide selector on every pointermove just to keep finding nothing. The
 * negative result is cached for this window; the scroll path never needs it (it
 * resolves the viewport from the event target), so a late hover only ever costs
 * a quarter second.
 */
const LOOKUP_INTERVAL_MS = 250

/** The bar's reveal state is per viewport; there is only ever one expanded one. */
interface RevealState {
  hovered: HTMLElement | null
  scrolling: HTMLElement | null
  timer: ReturnType<typeof setTimeout> | undefined
}

/**
 * Install the reveal controller.
 * @returns a disposer that removes the listeners, the pending linger and both
 * attributes, so an unload or an HMR reload leaves no marks behind.
 */
export function installSidebarBarReveal(): () => void {
  if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') {
    // A harness without a live document (or a non-browser host) has nothing to reveal.
    return () => {}
  }

  const state: RevealState = { hovered: null, scrolling: null, timer: undefined }
  let cached: HTMLElement | null = null
  let lastLookup = 0

  const viewport = (): HTMLElement | null => {
    if (cached !== null && cached.isConnected) return cached
    const now = Date.now()
    if (cached === null && now - lastLookup < LOOKUP_INTERVAL_MS) return null
    lastLookup = now
    const found = document.querySelector(VIEWPORT_SELECTOR)
    cached = found === null ? null : (found as HTMLElement)
    return cached
  }

  const setHovered = (next: HTMLElement | null): void => {
    if (state.hovered === next) return
    state.hovered?.removeAttribute(HOVER_ATTRIBUTE)
    state.hovered = next
    next?.setAttribute(HOVER_ATTRIBUTE, '')
  }

  const stopLinger = (): void => {
    if (state.timer === undefined) return
    clearTimeout(state.timer)
    state.timer = undefined
  }

  const markScrolling = (area: HTMLElement): void => {
    if (state.scrolling !== area) {
      state.scrolling?.removeAttribute(SCROLL_ATTRIBUTE)
      state.scrolling = area
    }
    area.setAttribute(SCROLL_ATTRIBUTE, '')
    stopLinger()
    state.timer = setTimeout(() => {
      state.timer = undefined
      state.scrolling?.removeAttribute(SCROLL_ATTRIBUTE)
      state.scrolling = null
    }, SCROLL_LINGER_MS)
  }

  const onScroll = (event: Event): void => {
    const target = event.target
    if (target === null || typeof (target as Element).closest !== 'function') return
    const area = (target as Element).closest(VIEWPORT_SELECTOR)
    if (area === null) return
    markScrolling(area as HTMLElement)
  }

  const onPointerMove = (event: PointerEvent): void => {
    const area = viewport()
    if (area === null) {
      setHovered(null)
      return
    }
    const rect = area.getBoundingClientRect()
    const insideY = event.clientY >= rect.top && event.clientY <= rect.bottom
    const fromRight = rect.right - event.clientX
    const insideStrip = fromRight >= -HOVER_SLOP_PX && fromRight <= HOVER_STRIP_PX
    setHovered(insideY && insideStrip ? area : null)
  }

  const onPointerLeave = (): void => setHovered(null)

  document.addEventListener('scroll', onScroll, true)
  document.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerleave', onPointerLeave)

  return () => {
    document.removeEventListener('scroll', onScroll, true)
    document.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerleave', onPointerLeave)
    stopLinger()
    state.hovered?.removeAttribute(HOVER_ATTRIBUTE)
    state.scrolling?.removeAttribute(SCROLL_ATTRIBUTE)
    state.hovered = null
    state.scrolling = null
    cached = null
  }
}
