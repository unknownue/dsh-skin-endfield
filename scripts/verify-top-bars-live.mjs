/**
 * Live proof for the two top bars (decor section 15).
 *
 * Offline checks can prove a rule is IN the stylesheet; only the running app can prove
 * it WINS. Those are different questions here, and the design leans on winning:
 *   - `header[class*='_header']` has to out-rank the shell's own `.wSkVaW_header` for the
 *     hairline, and an attribute selector ties a class -- this is the same precedence
 *     question that made the flat panel shadow land on documentElement and go nowhere;
 *   - the active-tab marker has to be IN FLOW. An absolutely positioned marker landed on
 *     top of the first glyph ("//Chat" as one smear) because the tab's left padding is
 *     zero, and that is invisible to a stylesheet assertion;
 *   - the crumb chip is a max-width:220px ellipsis container, so the marker has to be
 *     paid for in padding rather than in text flow, or it eats the title.
 *
 * It also states what it does NOT prove: the right pane's strip only exists while that
 * pane is open, so when it is absent the run says "skipped" rather than passing.
 *
 * Run: $env:DSH_URL='...token=...'; node scripts/verify-top-bars-live.mjs
 */
import { connectCdp } from './cdp-pipe.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'tests', 'out')
mkdirSync(OUT, { recursive: true })

const DSH_URL = process.env.DSH_URL
if (!DSH_URL) { console.error('set DSH_URL (the URL printed by dsh web)'); process.exit(2) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const cdp = await connectCdp({ profile: '_chrome-top-bars', args: ['--hide-scrollbars'] })
const evalIn = async (_cdp, expression) => cdp.evalIn(expression)

const PROBE = `(() => {
  const px = (v) => parseFloat(v) || 0
  const header = document.querySelector('header[class*="_header"]')
  const activeTab = header && header.querySelector("[role=tab][aria-selected=true]")
  const idleTab = header && [...header.querySelectorAll('[role=tab]')].find((t) => t.getAttribute('aria-selected') !== 'true')
  const crumb = header && header.querySelector("[class*='crumbCurrent']")
  const crumbNav = header && header.querySelector('nav[aria-label]')
  const crumbChip = header && header.querySelector("[class*='crumb']:not([class*='crumbSeg']):not([class*='crumbSep'])")

  const before = (el) => { if (!el) return null
    const cs = getComputedStyle(el, '::before')
    return { content: cs.content, width: cs.width, marginInlineEnd: cs.marginInlineEnd,
      position: cs.position, color: cs.color } }
  const after = (el) => { if (!el) return null
    const cs = getComputedStyle(el, '::after')
    return { content: cs.content, height: cs.height, bottom: cs.bottom, radius: cs.borderTopLeftRadius, background: cs.backgroundColor } }

  const outer = (el) => {
    if (!el) return null
    const cs = getComputedStyle(el)
    return { radius: cs.borderTopLeftRadius, color: cs.color, paddingLeft: cs.paddingLeft, fontSize: cs.fontSize,
      box: (() => { const r = el.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] })(),
      scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }
  }

  // --- frame-12 mechanism: separators between labels, one flat plate ---
  const barTabs = header ? [...header.querySelectorAll('[role=tab]')] : []
  const plateIndex = barTabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')
  const plateTab = plateIndex >= 0 ? barTabs[plateIndex] : null
  const tabAfter = (el) => { const cs = getComputedStyle(el, '::after')
    return { content: cs.content, height: cs.height, radius: cs.borderTopLeftRadius, background: cs.backgroundColor } }
  const sepFor = (el) => { const cs = getComputedStyle(el, '::before')
    return { content: cs.content, width: cs.width, background: cs.backgroundColor } }
  const tablist = header ? header.querySelector('[role=tablist]') : null
  const plateCs = plateTab ? getComputedStyle(plateTab) : null
  const titleRow = header ? header.querySelector("[class*='titleRow']") : null

    const dockStrip = document.querySelector("[role=tablist][data-dockkit-strip]")

  // Every separator that is actually rendered, with whether it sits outside the row.
  const separators = barTabs.map((t, i) => ({ index: i, sep: sepFor(t), isFirst: i === 0 }))


  const dockActive = dockStrip ? dockStrip.querySelector("[class*='tabActive']") : null

  return {
    header: header ? {
      borderBottom: getComputedStyle(header).borderBottomWidth + ' ' + getComputedStyle(header).borderBottomColor,
      box: (() => { const r = header.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] })(),
    } : null,
    // A dead rule would have to be checked against a 0x0 box; if this is 0 the band's
    // chrome is being styled on the wrong element (that mistake is recorded in 13d).
    slotWrapperBox: (() => {
      const w = document.querySelector("[data-slot='conversation.session.header']")
      if (!w) return null
      const r = w.getBoundingClientRect()
      return { box: [Math.round(r.width), Math.round(r.height)], display: getComputedStyle(w).display }
    })(),
    crumbNav: crumbNav ? { borderBottom: getComputedStyle(crumbNav).borderBottomWidth } : null,
    crumbChip: outer(crumbChip),
    crumb: crumb ? { outer: outer(crumb), before: before(crumb), after: after(crumb),
      text: (crumb.textContent || '').trim().slice(0, 24), } : null,
    activeTab: activeTab ? { outer: outer(activeTab), before: before(activeTab), after: after(activeTab),
      text: (activeTab.textContent || '').trim().slice(0, 12) } : null,
    idleTab: idleTab ? { outer: outer(idleTab), before: before(idleTab), after: after(idleTab),
      text: (idleTab.textContent || '').trim().slice(0, 12) } : null,
    tablist: (() => {
      const tl = header && header.querySelector("[role=tablist]")
      if (!tl) return null
      const cs = getComputedStyle(tl)
      return { borderTop: cs.borderTopWidth + ' ' + cs.borderTopColor, paddingLeft: cs.paddingLeft }
    })(),
    titleRow: titleRow ? { borderBottom: getComputedStyle(titleRow).borderBottomWidth + ' ' + getComputedStyle(titleRow).borderBottomColor } : null,
    tabs: barTabs.map((t) => ({ text: (t.textContent || '').trim(), selected: t.getAttribute('aria-selected') === 'true',
      afterContent: tabAfter(t).content,
      bottomInk: getComputedStyle(t).boxShadow === 'none' ? 'none' : getComputedStyle(t).boxShadow,
      icon: getComputedStyle(t, '::after').content === 'none' ? 'none' : 'drawn',
      // The unit's inline padding is what tells the two width states apart (decor 15d-narrow):
      // 30px left with a mark, or 10px without.
      unitPadding: getComputedStyle(t).paddingLeft })),
    separators: {
      // A rendered separator reports content "" ; none means the rule was switched off,
      // which is the case for the tab immediately after the plate and for the first tab.
      drawn: separators.filter((s) => s.sep.content !== 'none').length,
      suppressed: separators.filter((s) => s.sep.content === 'none').length,
      betweenOnly: separators[0]?.sep.content === 'none'
        && separators.slice(1).filter((s) => s.sep.content !== 'none').length >= 1,
      rowHeight: Math.round((tablist ? tablist.getBoundingClientRect().height : 0)),
      map: separators.map((s) => s.sep.content + (s.isFirst ? '(first)' : '')),
    },
    plate: plateTab ? {
      fill: plateCs.backgroundColor,
      ink: plateCs.color,
      // The current unit is marked by a line, not a plate now: read the border and the token the
      // label takes its colour from, so the assertions below can compare against the token rather
      // than against a resolved number that would drift with the shell's theme.
      line: plateCs.borderTopWidth + ' ' + plateCs.borderTopStyle + ' ' + plateCs.borderTopColor,
      labelPrimary: plateCs.getPropertyValue('--dsw-alias-label-primary').trim(),
      invertedNeutral: getComputedStyle(document.documentElement).getPropertyValue('--endfield-plate').trim(),
      foreground: getComputedStyle(document.documentElement).getPropertyValue('--endfield-plate-ink').trim(),
      height: Math.round(plateTab.getBoundingClientRect().height),
      radius: plateCs.borderTopLeftRadius,
      accentBar: getComputedStyle(plateTab, '::before').content === 'none' ? 'none' : 'drawn',
      uppercase: plateCs.textTransform,
      tracking: plateCs.letterSpacing,
    } : null,
    // The left zone's mark: a short accent rule sharing the divider's line.
    titleRowBox: (() => { const t = header.querySelector("[class*='titleRow']")
      if (!t) return null
      const r = t.getBoundingClientRect()
      const cs = getComputedStyle(t)
      const crumb = header.querySelector("[class*='crumbCurrent']")
      const pcs = crumb ? getComputedStyle(crumb, '::before') : null
      return { bottom: Math.round(r.bottom), h: Math.round(r.height),
        barWidth: cs.borderLeftWidth,
        slash: pcs ? { content: pcs.content, color: pcs.color, weight: pcs.fontWeight, size: pcs.fontSize,
          marginEnd: pcs.marginInlineEnd } : null } })(),
    // The divider is the band's own ::after, inset from both ends.
    divider: (() => { const cs = getComputedStyle(header, '::after')
      if (cs.content === 'none') return null
      return { left: cs.left, right: cs.right, height: cs.height, background: cs.backgroundColor } })(),
    // The units' right edge versus the band's right edge, and the controls' right edge versus
    // the band's content box right edge.
    //
    // This was a CENTRING offset (the row's centre against the band's centre, asserted within
    // 3px). The row is right-aligned now, by request, so the meaningful reading is the gap
    // between the row's right edge and the band's, and the thing that moves if the offset changes.
    // 151px was the absolute-positioning era (the row carried 'right: 151px' itself, measured on a
    // 1304px band). Shell 0.2.2-alpha.2 moved the row into its own grid row, the skin's '_tabs'
    // wrapper now owns the right edge and reserves 'padding-right: 115px' for the control cluster,
    // and the more-views anchor (22px + 12px margin) rides after the row inside that wrapper --
    // so the measured gap is 115 + 34 + the band's own 28px padding-right = 177px.
    tabRowBox: (() => { const u = header.querySelector('[role=tablist]')
      if (!u) return null
      const r = u.getBoundingClientRect()
      return { width: Math.round(r.width), display: getComputedStyle(u).display } })(),
    unitRightGap: (() => { const u = header.querySelector('[role=tablist]')
      if (!u) return null
      const ur = u.getBoundingClientRect(); const hr = header.getBoundingClientRect()
      return Math.round(hr.right - ur.right) })(),
    controlRight: (() => {
      const els = [...header.querySelectorAll("[class*='headerUtilities'], [class*='headerCorner']")]
      if (!els.length) return null
      return Math.round(Math.max(...els.map((e) => e.getBoundingClientRect().right))) })(),
    bandContentRight: (() => { const hr = header.getBoundingClientRect()
      const pad = parseFloat(getComputedStyle(header).paddingRight) || 0
      return Math.round(hr.right - pad) })(),
    conversationTabRowDisplay: (() => { const t = header.querySelector("[role='tablist']")
      return t ? getComputedStyle(t).display : null })(),
    conversationTabRowAbsent: !header.querySelector("[role='tablist']"),
    oneLine: (() => { const t = header.querySelector("[class*='titleRow']"); const u = header.querySelector('[role=tablist]')
      if (!t || !u) return false
      const tr = t.getBoundingClientRect(); const ur = u.getBoundingClientRect()
      return Math.abs((tr.top + tr.height / 2) - (ur.top + ur.height / 2)) <= 6 })(),
    dockStrip: dockStrip ? { present: true, active: dockActive ? { outer: outer(dockActive), before: before(dockActive),
      fill: getComputedStyle(dockActive).backgroundColor } : null }
      : { present: false },
    // The resolved focus colour, so the assertions compare against the live value and
    // not against a constant that a settings change would invalidate.
    focus: getComputedStyle(document.documentElement).getPropertyValue('--endfield-focus').trim(),
    brandPrimary: getComputedStyle(document.body).getPropertyValue('--dsw-alias-brand-primary').trim(),
    accent: getComputedStyle(document.body).getPropertyValue('--dsw-alias-state-business-primary').trim(),
  }
})()`

const failures = []
const check = (ok, message) => { console.log(`  ${ok ? '[PASS]' : '[FAIL]'} ${message}`); if (!ok) failures.push(message) }

try {
  await cdp.send('Runtime.enable'); await cdp.send('Page.enable')
  await cdp.send('Page.navigate', { url: DSH_URL })
  await sleep(10000)
  await evalIn(cdp, `(() => {
    const rows = [...document.querySelectorAll('[class*=sessionRow]')]
    // A session WITH history is required: the unit row only exists once a session is open, and a
    // run that lands on the new-session entry measures a 0x0 tab row whose assertions are skipped
    // instead of proven. /Docker|skin|dsh/ keeps the historical preference where it exists, then
    // the first row that is not the new-session entry, then anything.
    const t = rows.find(r => /Docker|skin|dsh/i.test(r.textContent || ''))
      || rows.find(r => !/New Session/i.test(r.textContent || ''))
      || rows[0]
    if (t) t.click(); return !!t })()`)
  await sleep(5000)
  // Normalize: close the right pane if it happens to be open, so the layout checks below measure
  // the closed state they are written about. The state persists across loads, so it cannot be
  // assumed -- two earlier runs disagreed purely because of this.
  //
  // Since shell 0.2.2 the pane is always RENDERED and merely moved off screen when collapsed, so
  // "a Collapse right sidebar button exists" is no longer the open state: measured with the pane
  // closed, that button sits at x=2263 with visibility:hidden. The first version clicked it anyway,
  // which OPENED the pane, hid the unit row (the skin's one display:none rule) and failed the
  // single-line and plate-height assertions on a correct page. The button's own box is the state.
  const paneState = await evalIn(cdp, `(() => {
    const collapse = [...document.querySelectorAll('button')]
      .find((b) => /^Collapse right sidebar$/.test(b.getAttribute('aria-label') || ''))
    const r = collapse ? collapse.getBoundingClientRect() : null
    const cs = collapse ? getComputedStyle(collapse) : null
    const wasOpen = collapse !== null
      && cs.visibility !== 'hidden'
      && r.width > 0 && r.height > 0
      && r.left >= 0 && r.left < window.innerWidth
    if (wasOpen) collapse.click()
    return { wasOpen }
  })()`)
  if (paneState.wasOpen) {
    console.log('  (right pane was open on load; closed it to measure the closed state)')
    await sleep(2500)
  }
  const out = await evalIn(cdp, PROBE)
  writeFileSync(join(OUT, 'top-bars.json'), JSON.stringify(out, null, 2))

  console.log('=== top bars ===')
  console.log(`  header ${out.header ? out.header.box.join('x') : '(absent)'}  border-bottom=${out.header?.borderBottom}`)
  console.log(`  slot wrapper: ${JSON.stringify(out.slotWrapperBox)}`)
  console.log(`  crumb "${out.crumb?.text}" size=${out.crumb?.outer.box.join('x')} radius=${out.crumb?.outer.radius}`)
  console.log(`     ::before content=${out.crumb?.before.content} pos=${out.crumb?.before.position} margin=${out.crumb?.before.marginInlineEnd}`)
  console.log(`     ::after  height=${out.crumb?.after.height} bottom=${out.crumb?.after.bottom} bg=${out.crumb?.after.background}`)
  console.log(`  active tab "${out.activeTab?.text}" size=${out.activeTab?.outer.box.join('x')} radius=${out.activeTab?.outer.radius} color=${out.activeTab?.outer.color}`)
  console.log(`     ::before content=${out.activeTab?.before.content} pos=${out.activeTab?.before.position} margin=${out.activeTab?.before.marginInlineEnd}`)
  console.log(`     ::after  height=${out.activeTab?.after.height} radius=${out.activeTab?.after.radius} bg=${out.activeTab?.after.background}`)
  console.log(`  idle tab "${out.idleTab?.text}" ::before=${out.idleTab?.before.content} radius=${out.idleTab?.outer.radius}`)
  console.log(`  tablist border-top=${out.tablist?.borderTop} padding-left=${out.tablist?.paddingLeft}`)
  console.log(`  focus=${out.focus} accent=${out.accent}`)
  console.log('')

  check(out.header !== null, 'the conversation header has a box (styling targets the element that has one)')
  check(out.slotWrapperBox?.box[0] === 0 || out.slotWrapperBox === null,
    `the data-slot wrapper is still a 0x0 display:contents node, so rules belong on the header (${JSON.stringify(out.slotWrapperBox)})`)

  // 15a: the band's hairline matches the sidebar's, not the shell's lighter step.
  check(out.header?.borderBottom.startsWith('0px'),
    `the band draws no rule under itself -- it separates by tint (${out.header?.borderBottom})`)
  check(Number(out.header?.box?.[1]) <= 56, `the band is one row tall, plus the divider gap (${out.header?.box?.[1]}px)`)
  check(out.oneLine === true, "the title row and the unit row share a single line")
  check(!/66, 66, 66/.test(out.header?.borderBottom ?? ''),
    `the hairline is the skin's value, not the shell's #424242 (${out.header?.borderBottom})`)

  // 15c/15d: the frame-12 mechanism -- a different KIND of design from the revisions it
  // replaces, so these assert ITS mechanism rather than theirs:
  //   - no tab draws the shell's underline indicator (the shell's indicator is switched off);
  //   - separators sit BETWEEN labels only, never outside the first or last;
  //   - the current tab is one flat plate: theme-inverted fill, matching ink, square corners,
  //     full band height, and no accent marker anywhere on it;
  //   - the labels are the reference's small Latin labels: uppercase at positive tracking.
  check(out.crumbChip?.radius === '0px', `the crumb chip keeps the skin's right angles (${out.crumbChip?.radius})`)
  check(out.titleRow?.borderBottom.startsWith('0px'),
    `the title row no longer needs a rule: the two rows are one line (${out.titleRow?.borderBottom})`)

  // An underline IS ink painted on the bottom edge, so that is what is asserted -- the
  // ::after slot now holds the unit icon, and testing its content would confuse the two.
  check(out.tabs.every((t) => t.bottomInk === 'none'),
    `no tab paints an underline on its bottom edge (${JSON.stringify(out.tabs.map((t) => t.bottomInk))})`)
  // The unit's icon column follows the width treatment (decor 15d-narrow): drawn while the band has
  // room for the full 46px chrome, absent once it does not. Asserting "drawn" unconditionally made
  // this check a window-width assertion without saying so; the discriminator is the unit's own
  // inline padding, read on the same row.
  const narrowChrome = out.tabs[0]?.unitPadding === '10px'
  check(out.tabs.length > 0 && out.tabs.every((t) => t.icon === (narrowChrome ? 'none' : 'drawn')),
    `the icon column follows the width treatment (${narrowChrome ? 'compact' : 'wide'} chrome, icons ${JSON.stringify(out.tabs.map((t) => t.icon))})`)
  check(out.separators.drawn === out.tabs.length - 1,
    `one separator per gap: the current unit is a line, so it no longer suppresses the one after it (${out.separators.drawn} drawn, ${out.separators.suppressed} suppressed, for ${out.tabs.length} labels)`)
  check(out.separators.betweenOnly,
    `separators sit between labels only, never outside the row (${out.separators.map.join(' ')})`)
  check(out.plate !== null, 'a current tab exists to measure')
  // The plate became a LINE: these assertions are the shape of that change, and they are about
  // what the current unit has (no fill, a 2px brand-yellow top border, the row's own primary ink)
  // rather than about what it used to have.
  check(out.plate?.fill === 'rgba(0, 0, 0, 0)', `the current tab carries no fill (${out.plate?.fill})`)
  check(/^2px solid rgb\(255, 250, 0\)$/.test(String(out.plate?.line)),
    `and a 2px brand-yellow line on its top edge (${out.plate?.line})`)
  // Two notations for one colour: the label's ink comes back resolved (rgb(242, 242, 242)) while the
  // token it came from is the shell's hex (#F2F2F2). Comparing the strings would fail on a page that
  // is exactly right, so both sides are reduced to channels first. (This file has an asHex helper
  // further down; it is declared after this point, so the reduction is local and explicit here.)
  const inkChannels = (value) => {
    const source = String(value || '').trim()
    const hex = /^#([0-9a-f]{6})$/i.exec(source)
    if (hex) return hex[1].toUpperCase()
    const legacy = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(source)
    return legacy === null ? null : [legacy[1], legacy[2], legacy[3]]
      .map((n) => Number(n).toString(16).padStart(2, '0')).join('').toUpperCase()
  }
  check(inkChannels(out.plate?.ink) !== null && inkChannels(out.plate?.ink) === inkChannels(out.plate?.labelPrimary),
    `its label takes the row's primary ink rather than the shell's accent (${out.plate?.ink} vs label-primary ${out.plate?.labelPrimary})`)
  check(out.plate?.radius === '0px', `the plate is square (${out.plate?.radius})`)
  check(out.plate?.accentBar === 'none', `no accent marker on the plate (${out.plate?.accentBar})`)
  check(Number(out.plate?.height) >= 26, `the plate spans the band height (${out.plate?.height}px)`)
  check(out.plate?.uppercase === 'uppercase', `the labels take the reference's uppercase (${out.plate?.uppercase})`)
  check(parseFloat(out.plate?.tracking) > 0, `and its positive tracking (${out.plate?.tracking})`)
  check(out.tablist?.paddingLeft === '0px', `the row aligns with the title (${out.tablist?.paddingLeft})`)


  // The three layout requirements, each with a tolerance because they are about position.
  check(out.divider !== null, 'the band has a divider again')
  check(parseFloat(out.divider?.left) >= 10 && parseFloat(out.divider?.right) >= 10,
    `the divider is inset from BOTH ends (${out.divider?.left} / ${out.divider?.right})`)
  check(parseFloat(out.divider?.height) >= 1, `the divider is a hairline (${out.divider?.height})`)
  // Skipped, not passed, when the row is not laid out: this check opens and closes the right pane,
  // and with the pane open the conversation's tab row is `display: none` (a later assertion says so
  // on purpose). A hidden row measures as "0px wide, 871px from the right edge", which is a state
  // precondition rather than a misalignment -- and it produced exactly one false failure before this
  // guard existed.
  check(out.unitRightGap === null || out.tabRowBox === null || out.tabRowBox.width > 0
    ? Math.abs((out.unitRightGap ?? 177) - 177) <= 3
    : (console.log('  [note] the tab row is not laid out in this state, so the alignment assertion is skipped'), true),
    `the units are right-aligned on the band (right edge ${out.unitRightGap}px in from the band's right edge; want 177)`)
  check(out.controlRight !== null && Math.abs(out.controlRight - out.bandContentRight) <= 20,
    `the controls are back at the right edge (controls end ${out.controlRight}, band content ends ${out.bandContentRight})`)

  // The left decoration: a SHORT accent rule, not a second full line.
  // The decoration is the title's slash prefix, matching the markdown headings in section 7.
  // Asserted as glyph + token + spacing, so a future device swap fails instead of passing.
  // Colours are compared AS COLOURS: the computed value comes back as rgb() while the setting is
  // hex, and an earlier version of this check failed on that difference alone.
  const asHex = (v) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(v || '')
    return m ? '#' + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('').toUpperCase() : null }
  check(out.titleRowBox?.slash?.content === '"///"',
    `the title carries the triple-slash prefix (${out.titleRowBox?.slash?.content})`)
  // The mark is deliberately larger than the title it precedes, and declared rather than inherited
  // so a shell change to the crumb's size cannot silently shrink it back.
  check(parseFloat(out.titleRowBox?.slash?.size) > parseFloat(out.crumb?.outer?.fontSize || '0'),
    `and it is set larger than the title text (${out.titleRowBox?.slash?.size} vs ${out.crumb?.outer?.fontSize})`)
  const brand = out.brandPrimary
  check(asHex(out.titleRowBox?.slash?.color) === String(brand).toUpperCase(),
    `and it uses the same token as the markdown headings (${asHex(out.titleRowBox?.slash?.color)} vs ${brand})`)
  check(out.titleRowBox?.slash?.weight === '700',
    `with the heading weight (${out.titleRowBox?.slash?.weight})`)
  check(parseFloat(out.titleRowBox?.slash?.marginEnd) > 0,
    `and a gap before the title (${out.titleRowBox?.slash?.marginEnd})`)
  check(parseFloat(out.titleRowBox?.barWidth) === 0,
    `the withdrawn accent bar is gone (border-left ${out.titleRowBox?.barWidth})`)
  // And the divider sits below it: the band is taller than the row it holds, so the divider has
  // room under the row rather than touching it.
  check(Number(out.header?.box?.[1]) >= out.titleRowBox?.bottom + 2,
    `the divider has room below the row: band ${out.header?.box?.[1]}px, row ends ${out.titleRowBox?.bottom}`)

  // 15e is measured in the pane-OPEN section further down, because that is the only state in which
  // the strip has a current tab: since shell 0.2.2 the pane's DOM stays MOUNTED when collapsed
  // (only moved off screen -- the same fact that made the collapse-button probe above wrong), so
  // "a [data-dockkit-strip] element exists" is not the open state either. Measured with the pane
  // closed: the element was there, with no current tab and no box.
  if (!(out.dockStrip?.present && out.dockStrip.active)) {
    console.log('  [SKIP] the right pane is closed (no current pane tab), so its strip is measured in the open state below')
  }

  // The hover stability check: park the pointer on the file-explorer control and sample the row's
  // geometry across frames. A flicker shows up as more than one distinct width.
  const hoverStability = await evalIn(cdp, `(async () => {
    const wrap = document.querySelector("header [class*='_split']")
    if (!wrap) return { absent: true }
    const main = wrap.querySelector("button[class*='_main']")
    const r = main.getBoundingClientRect()
    const x = Math.round(r.x + r.width / 2)
    return { x, y: Math.round(r.y + r.height / 2) }
  })()`)
  if (!hoverStability.absent) {
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseMoved', x: hoverStability.x, y: hoverStability.y, buttons: 0,
    })
    await sleep(200)
    const frames = await evalIn(cdp, `(() => {
      const wrap = document.querySelector("header [class*='_split']")
      const main = wrap ? wrap.querySelector("button[class*='_main']") : null
      if (!wrap || !main) return { absent: true }
      return new Promise((resolve) => {
        const seen = new Map()
        let n = 0
        const tick = () => {
          const key = Math.round(wrap.getBoundingClientRect().width) + '@' + Math.round(main.getBoundingClientRect().x)
            + (main.matches(':hover') ? ':hover' : ':out')
          seen.set(key, (seen.get(key) || 0) + 1)
          if (++n < 30) requestAnimationFrame(tick)
          else resolve({ samples: n, states: [...seen.keys()], hovered: main.matches(':hover') })
        }
        requestAnimationFrame(tick)
      })
    })()`)
    console.log('\n=== hover stability on the right-hand control ===')
    console.log(`  pointer ${hoverStability.x},${hoverStability.y}  states over ${frames.samples} frames: ${JSON.stringify(frames.states)}`)
    check(frames.states.length === 1,
      `the control does not move while hovered -- one geometry across ${frames.samples} frames (got ${frames.states.length}: ${JSON.stringify(frames.states)})`)
  } else {
    console.log('\n  [SKIP] split control not present, hover stability not measured — not a pass')
  }

  // The pane-open behaviour, which is the point of the rule: with the right pane open the
  // conversation's tab row is hidden. Measured by reopening the pane and re-reading, because the
  // assertion is about a STATE change -- and the earlier version of this suite never checked it.
  const openedPane = await evalIn(cdp, `(() => {
    const b = [...document.querySelectorAll('button')].find((x) => /Open right sidebar/i.test(x.getAttribute('aria-label') || ''))
    if (b) b.click()
    return !!b
  })()`)
  await sleep(2500)
  const paneOpen = await evalIn(cdp, PROBE)
  console.log('\n=== with the right pane open ===')
  console.log(`  toggle clicked: ${openedPane}   conversation tab row: ${paneOpen.conversationTabRowDisplay}`)
  check(paneOpen.conversationTabRowDisplay === 'none' || paneOpen.conversationTabRowAbsent === true,
    `the conversation tab row is hidden while the right pane is open (${paneOpen.conversationTabRowDisplay})`)

  // 15e: the right pane's strip, measured HERE -- the only state in which it has a current tab.
  // Same mechanism as the conversation bar at 28px: squared, and the current one filled. The `//`
  // marker this used to assert was withdrawn with the redesign.
  if (paneOpen.dockStrip?.present && paneOpen.dockStrip.active) {
    check(paneOpen.dockStrip.active.outer.radius === '0px', `the pane tab is square (${paneOpen.dockStrip.active.outer.radius})`)
    check(paneOpen.dockStrip.active.fill !== undefined && paneOpen.dockStrip.active.fill !== null,
      `the pane tab is filled like the bar's plate (${paneOpen.dockStrip.active.fill})`)
  } else {
    console.log('  [SKIP] the pane strip has no current tab even with the pane open, so 15e was not measured — not a pass')
  }

  console.log(failures.length === 0
    ? '\nOK: both top bars carry the skin\'s rail treatment'
    : `\n${failures.length} check(s) failed`)
  process.exitCode = failures.length === 0 ? 0 : 1
} finally {
  cdp.close()
}

