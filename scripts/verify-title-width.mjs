/**
 * Offline proof for the session-title budget (decor section 15c-quater).
 *
 * WHAT IT PROVES, and why each assertion exists:
 *   1. The 220px cap belongs to the SHELL. With the skin's sheets disabled the current title (a
 *      content-box span) measures a 220px text box and clips while hundreds of px of the row are
 *      empty. This is the defect, and it is DSH's own hardcoded CSS, not this skin's.
 *   2. THE SKIN DID NOT CAUSE IT. With the skin on and the shell's cap restored (the "before"
 *      column), the crumb measures exactly the same. Everything else the skin draws in that band
 *      leaves the cap alone.
 *   3. THE FIX USES THE SPARE ROOM, AND ONLY THE SPARE ROOM. Shipped, the title's text box is
 *      max(220px, titleRow - 900px); the 900px budget is measured (see decor.ts 15c-quater) and the
 *      action chips stay at least 8px clear of the view-tab row at four AND five units.
 *   4. NOTHING ELSE MOVES. Below a 1120px title row the formula resolves under 220px and the floor
 *      hands the shell's cap back: at every narrow width the shipped crumb must equal the "before"
 *      crumb exactly. A short title must still hug its text, and the current-location rule must
 *      still equal the text box (it rides `::after`, so a wider title must widen the rule with it,
 *      never the chip).
 *   5. THE GUARD. With ancestor crumbs in front of the title (a subagent conversation) the title no
 *      longer owns the line, so the shell's 220px must stay.
 *
 * Run: pnpm verify:title-width   (offline: builds the built-bundle fixture in headless Chrome)
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = join(import.meta.dirname, '..')
const OUT = join(ROOT, 'tests', 'out')
mkdirSync(OUT, { recursive: true })

const {
  buildPage, MEASURE, SKIN_TOGGLE, resolveBrowser,
  LONG_TITLE, MEDIUM_TITLE, SHORT_TITLE, VIEWS_FIVE, SKIN_DECOR,
} = await import(pathToFileURL(join(ROOT, 'scripts', 'title-width-fixture.mjs')).href)
const { connectCdp } = await import(pathToFileURL(join(ROOT, 'scripts', 'cdp-pipe.mjs')).href)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const results = []
const check = (name, fn) => {
  try {
    const detail = fn()
    results.push({ ok: true, name, detail })
  } catch (error) {
    results.push({ ok: false, name, detail: error.message })
  }
}
const assert = (condition, message) => { if (!condition) throw new Error(message) }
const near = (value, expected, tolerance = 1) => Math.abs(value - expected) <= tolerance

/* ---- source-level guardrail: the rule is in the built bundle, with both halves ---- */
check('the built decor carries the budget and the single-crumb guard', () => {
  assert(/max-width:\s*max\(220px,\s*calc\(100cqw - 900px\)\)/.test(SKIN_DECOR),
    'decor does not contain max-width: max(220px, calc(100cqw - 900px))')
  assert(/\[class\*='crumbs'\]\s*>\s*\[class\*='crumbSeg'\]:only-child\s+\[class\*='crumbCurrent'\]/.test(SKIN_DECOR),
    'decor does not guard the budget on the title being the only crumb segment')
  assert(/\[class\*='titleRow'\]\s*\{[^}]*container-type:\s*inline-size/.test(SKIN_DECOR),
    'decor does not re-declare container-type on the title row (cqw would fall back to the viewport)')
  assert(/@container\s*\(min-width:\s*0px\)[\s\S]{0,400}?100cqw - 900px/.test(SKIN_DECOR),
    'the budget is not inside a container query, so losing the container would resolve cqw against the viewport')
  return 'budget + :only-child guard + cqw container + container-query fail-safe present in lib/client.js'
})

const pageFile = join(OUT, 'verify-title-width.html')
writeFileSync(pageFile, buildPage({ title: LONG_TITLE, views: VIEWS_FIVE }), 'utf8')
const ancestorFile = join(OUT, 'verify-title-width-ancestors.html')
writeFileSync(ancestorFile, buildPage({ title: LONG_TITLE, views: VIEWS_FIVE, ancestors: 2 }), 'utf8')

const browser = resolveBrowser()
const client = await connectCdp({ browser, profile: '_chrome-title-width-verify', args: ['--hide-scrollbars', '--allow-file-access-from-files'] })
const send = (method, params) => client.send(method, params)
const evalIn = (expression) => client.evalIn(expression)
const setBefore = (on) => evalIn(`(() => {
  document.getElementById('probe-before')?.remove()
  if (${on}) {
    const s = document.createElement('style')
    s.id = 'probe-before'
    s.textContent = "body header[class*='_header'] [class*='crumbs'] > [class*='crumbSeg']:only-child [class*='crumbCurrent']{max-width:220px}"
    document.head.appendChild(s)
  }
  return true
})()`)
const setTitle = (text) => evalIn(`(() => { const c = document.querySelector('header [class*="crumbCurrent"]'); if (c) c.textContent = ${JSON.stringify(text)}; return true })()`)
const setUnits = (n) => evalIn(`(() => {
  const list = document.querySelector('header [role="tablist"]')
  const tabs = () => [...list.querySelectorAll('[role=tab]')]
  while (tabs().length > ${n}) tabs()[tabs().length - 1].remove()
  const proto = tabs()[0]
  while (tabs().length < ${n} && proto) { const c = proto.cloneNode(true); c.textContent = 'FILES'; list.appendChild(c) }
  return tabs().length
})()`)
const atWidth = async (width) => {
  await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false })
  await sleep(120)
}
const shipped = () => evalIn(MEASURE)
const beforeCol = async () => { await setBefore(true); await sleep(80); const m = await evalIn(MEASURE); await setBefore(false); await sleep(80); return m }
const stockCol = async () => { await evalIn(SKIN_TOGGLE(false)); await sleep(80); const m = await evalIn(MEASURE); await evalIn(SKIN_TOGGLE(true)); await sleep(80); return m }

try {
  await send('Page.enable')
  await atWidth(1920)
  await send('Page.navigate', { url: pathToFileURL(pageFile).href })
  await sleep(900)

  /* ---- 1. the defect is the shell's: 220px text box, huge free row ---- */
  await setTitle(LONG_TITLE)
  await atWidth(1920)
  const stock = await stockCol()
  check('stock DSH clips the title at a 220px text box (painted 236px)', () => {
    assert(near(stock.crumb.textBox, 220), `stock text box ${stock.crumb.textBox}px, expected 220`)
    assert(near(stock.crumb.box.w, 236), `stock painted chip ${stock.crumb.box.w}px, expected 236 (content-box span)`)
    assert(stock.crumb.truncated === true, 'stock title did not report an ellipsis')
    return 'text 220 / chip 236 / ellipsis, exactly the shell rule'
  })
  check('and it clips while the row is empty', () => {
    const free = stock.titleRow.r - stock.crumb.box.r
    assert(free > 500, `only ${free}px of free row — the probe cannot demonstrate the defect`)
    return `${Math.round(free)}px of empty row beside a clipped title`
  })

  /* ---- 2. the skin did not cause it: the before column matches the stock cap ---- */
  const before1920 = await beforeCol()
  check('the skin without the fix behaves exactly like the stock shell', () => {
    assert(near(before1920.crumb.textBox, 220), `before text box ${before1920.crumb.textBox}px, expected 220`)
    assert(before1920.crumb.truncated === true, 'before title was not clipped')
    assert(near(before1920.crumb.box.w, stock.crumb.box.w, 0.5), 'the skin moved the chip width even without the fix')
    return '220px text box, clipped: the cap is the shell\'s, not this skin\'s'
  })

  /* ---- 3. the fix: budget used, chips clear, at the shipped unit counts ---- */
  for (const width of [1920, 1800, 1500]) {
    await atWidth(width)
    await setTitle(LONG_TITLE)
    await setUnits(5)
    const shippedFive = await shipped()
    const rowWidth = shippedFive.titleRow.w
    const budget = Math.max(220, rowWidth - 900)
    check(`shipped, five units, ${width}px window: the title takes the measured budget`, () => {
      assert(near(rowWidth, width - 328), `title row ${rowWidth}px, expected ${width - 328}px (sidebar 280 + header padding 48)`)
      assert(near(parseFloat(shippedFive.crumb.maxWidth), Math.round(budget)), `max-width ${shippedFive.crumb.maxWidth}, expected ${Math.round(budget)}px`)
      assert(near(shippedFive.crumb.textBox, budget), `text box ${shippedFive.crumb.textBox}px, expected ${budget}px`)
      assert(shippedFive.crumb.textBox > 220, `the title did not grow past the old cap (${shippedFive.crumb.textBox}px)`)
      if (width === 1920) assert(shippedFive.crumb.textBox > 400, `only ${shippedFive.crumb.textBox}px at the widest window`)
      assert(shippedFive.crumb.truncated === true, 'the overlong title must still ellipsize at the budget')
      return `text ${shippedFive.crumb.textBox}px (was 220), clipped at the budget, not at the shell cap`
    })
    check(`shipped, five units, ${width}px window: the chips stay clear of the view-tab row`, () => {
      assert(shippedFive.gapChipToTabs >= 8, `only ${shippedFive.gapChipToTabs}px between the last chip and the tab row`)
      return `${shippedFive.gapChipToTabs}px of air before the tab row`
    })
    check(`shipped, ${width}px window: the current-location rule still equals the text box`, () => {
      assert(near(shippedFive.crumb.ruleWidth, shippedFive.crumb.textBox, 0.5),
        `rule ${shippedFive.crumb.ruleWidth}px vs text box ${shippedFive.crumb.textBox}px`)
      assert(near(shippedFive.crumb.box.w - shippedFive.crumb.textBox, 16), 'the crumb is no longer a content-box span with 8px side paddings')
      return `rule ${shippedFive.crumb.ruleWidth}px = text box`
    })
  }

  await atWidth(1920)
  await setUnits(5)
  const fiveUnits = await shipped()
  await setUnits(4)
  const shippedFour = await shipped()
  check('shipped, four units (this profile ships four views), 1920px window: the budget does not depend on the view count', () => {
    assert(shippedFour.tabCount === 4, `expected 4 units, measured ${shippedFour.tabCount}`)
    assert(parseFloat(shippedFour.crumb.maxWidth) === parseFloat(fiveUnits.crumb.maxWidth),
      `budget changed with the view count: ${shippedFour.crumb.maxWidth} vs ${fiveUnits.crumb.maxWidth}`)
    assert(shippedFour.crumb.textBox > 220, 'the title did not grow past the old cap')
    assert(shippedFour.gapChipToTabs > fiveUnits.gapChipToTabs + 8,
      `four units should clear ${fiveUnits.gapChipToTabs}px by another unit's worth, measured ${shippedFour.gapChipToTabs}px`)
    assert(shippedFour.gapChipToTabs >= 8, `only ${shippedFour.gapChipToTabs}px between the last chip and the tab row`)
    return `text ${shippedFour.crumb.textBox}px, ${shippedFour.gapChipToTabs}px of air (five units: ${fiveUnits.gapChipToTabs}px)`
  })

  /* ---- 4. narrow windows and short titles are untouched ---- */
  for (const width of [1400, 1300, 1100]) {
    await atWidth(width)
    await setTitle(LONG_TITLE)
    const beforeNarrow = await beforeCol()
    const shippedNarrow = await shipped()
    check(`narrow ${width}px window: identical to the pre-fix skin (the 220px floor)`, () => {
      assert(parseFloat(shippedNarrow.crumb.maxWidth) === 220, `max-width ${shippedNarrow.crumb.maxWidth}, expected the 220px floor`)
      assert(near(shippedNarrow.crumb.textBox, beforeNarrow.crumb.textBox, 0.5),
        `shipped ${shippedNarrow.crumb.textBox}px vs before ${beforeNarrow.crumb.textBox}px`)
      assert(shippedNarrow.crumb.truncated === beforeNarrow.crumb.truncated, 'clipping state changed below the floor')
      return `text ${shippedNarrow.crumb.textBox}px, same as before the fix`
    })
  }

  await atWidth(1920)
  await setTitle(SHORT_TITLE)
  const beforeShort = await beforeCol()
  const shippedShort = await shipped()
  check('a short title still hugs its text: no fixed width appears', () => {
    assert(shippedShort.crumb.textBox < 220, `short title grew to ${shippedShort.crumb.textBox}px`)
    assert(near(shippedShort.crumb.textBox, beforeShort.crumb.textBox, 0.5), 'the short title changed width with the fix')
    assert(shippedShort.crumb.truncated === false, 'the short title is clipped')
    return `${shippedShort.crumb.textBox}px, unchanged from the pre-fix skin`
  })

  /* ---- 5. the user-facing outcome: a real generated title now fits whole ---- */
  await setTitle(MEDIUM_TITLE)
  const beforeMedium = await beforeCol()
  const shippedMedium = await shipped()
  check('a 34-character title that used to clip now renders whole', () => {
    assert(beforeMedium.crumb.truncated === true && near(beforeMedium.crumb.textBox, 220), 'the "before" column must still clip')
    assert(shippedMedium.crumb.truncated === false, 'the shipped title is still clipped')
    assert(shippedMedium.crumb.textBox > 300, `only ${shippedMedium.crumb.textBox}px used`)
    return `before: clipped at 220px; shipped: ${shippedMedium.crumb.textBox}px, whole`
  })
  check('the /// marker survives the wider crumb', () => {
    assert(JSON.stringify(shippedMedium.crumb.before) === JSON.stringify('"///"'), `marker ::before content is ${shippedMedium.crumb.before}`)
    return '/// ::before still drawn'
  })

  /* ---- 6. the :only-child guard: ancestor crumbs keep the shell cap ---- */
  await send('Page.navigate', { url: pathToFileURL(ancestorFile).href })
  await sleep(800)
  await atWidth(1920)
  const ancestors = await shipped()
  check('ancestor-crumb (subagent) sessions keep the shell\'s 220px cap', () => {
    assert(ancestors.segCount >= 3, `expected ancestor segments, measured ${ancestors.segCount}`)
    assert(parseFloat(ancestors.crumb.maxWidth) === 220, `max-width ${ancestors.crumb.maxWidth}, expected the shell cap`)
    assert(near(ancestors.crumb.textBox, 220), `text box ${ancestors.crumb.textBox}px, expected 220`)
    return 'the budget does not apply when the title shares the crumb line'
  })

  /* ---- 7. fail-safe: if the title row stops being a query container, the budget goes inert ---- */
  await send('Page.navigate', { url: pathToFileURL(pageFile).href })
  await sleep(800)
  await atWidth(1920)
  await setTitle(LONG_TITLE)
  await setUnits(5)
  await evalIn(`(() => {
    const s = document.createElement('style')
    s.id = 'probe-no-container'
    s.textContent = "body header[class*='_header'] [class*='titleRow']{container-type:normal}"
    document.head.appendChild(s)
    return true
  })()`)
  await sleep(150)
  const withoutContainer = await shipped()
  check('losing the query container makes the budget inert instead of measuring the viewport', () => {
    assert(withoutContainer.crumb.maxWidth === '220px',
      `max-width ${withoutContainer.crumb.maxWidth} — a viewport-resolved cqw would be much larger`)
    assert(near(withoutContainer.crumb.textBox, 220), `text box ${withoutContainer.crumb.textBox}px, expected the shell cap`)
    return 'no container -> the container query is false -> pre-fix rendering'
  })
} finally {
  client.close()
}

let failed = 0
for (const result of results) {
  if (!result.ok) failed += 1
  console.log(`[${result.ok ? 'PASS' : 'FAIL'}] ${result.name}${result.detail ? `\n        ${result.detail}` : ''}`)
}
console.log(`\n${results.length - failed}/${results.length} checks passed (browser: ${browser})`)
process.exit(failed === 0 ? 0 : 1)
