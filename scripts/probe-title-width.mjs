/**
 * Probe: the top bar's session-title width, before and after decor section 15c-quater.
 *
 * Offline fixture (see scripts/title-width-fixture.mjs): the shell's verbatim ConversationRoot
 * stylesheet plus this skin's built decor, the real header nesting (current title is a SPAN, the
 * ancestor case is extra crumbSegs), a 280px sidebar and a five-unit view-tab row. Sweeps window
 * widths and reports, per width:
 *   - stock shell (skin sheets disabled): the 220px text cap and how much of the row is empty;
 *   - before (skin on, the shell's cap restored): what this skin shipped before the fix;
 *   - shipped: the title budget from decor 15c-quater.
 * It also measures a short and a medium title, and the ancestor-crumb case (the rule's :only-child
 * guard), and saves before/after screenshots.
 *
 * This is the offline half of the proof; the live half is the isolated skin-enabled probe host
 * recipe in docs/engineering-notes.md (no DevTools port exists on the packaged desktop app).
 *
 * Usage: pnpm probe:title-width
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = join(import.meta.dirname, '..')
const OUT = join(ROOT, 'tests', 'out')
mkdirSync(OUT, { recursive: true })

const {
  buildPage, MEASURE, SKIN_TOGGLE, resolveBrowser,
  LONG_TITLE, MEDIUM_TITLE, SHORT_TITLE, VIEWS_FIVE,
} = await import(pathToFileURL(join(ROOT, 'scripts', 'title-width-fixture.mjs')).href)
const { connectCdp } = await import(pathToFileURL(join(ROOT, 'scripts', 'cdp-pipe.mjs')).href)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const WIDTHS = [1920, 1800, 1650, 1500, 1420, 1400, 1300, 1200, 1100, 1000]
const BEFORES = `<style id="probe-before">body header[class*='_header'] [class*='crumbs'] > [class*='crumbSeg']:only-child [class*='crumbCurrent']{max-width:220px}</style>`

const page = buildPage({ title: LONG_TITLE, views: VIEWS_FIVE })
const pageFile = join(OUT, 'probe-title-width.html')
writeFileSync(pageFile, page, 'utf8')
const pageUrl = pathToFileURL(pageFile).href

const browser = resolveBrowser()
const client = await connectCdp({ browser, profile: '_chrome-title-width-probe', args: ['--hide-scrollbars', '--allow-file-access-from-files'] })
const send = (method, params) => client.send(method, params)
const evalIn = (expression) => client.evalIn(expression)

const setBefore = (on) => evalIn(`(() => {
  document.getElementById('probe-before')?.remove()
  if (${on}) { const holder = document.createElement('div'); holder.innerHTML = ${JSON.stringify(BEFORES)}; document.head.appendChild(holder.firstElementChild) }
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
const shot = async (name) => {
  const result = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(join(OUT, name), Buffer.from(result.data, 'base64'))
}

const rows = []
try {
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1000, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: pageUrl })
  await sleep(900)

  for (const width of WIDTHS) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false })
    await sleep(120)
    await setTitle(LONG_TITLE)
    await evalIn(SKIN_TOGGLE(false))
    await sleep(80)
    const shell = await evalIn(MEASURE)
    await evalIn(SKIN_TOGGLE(true))
    await setBefore(true)
    await sleep(80)
    const before = await evalIn(MEASURE)
    await setBefore(false)
    await sleep(80)
    const shipped = await evalIn(MEASURE)
    rows.push({ width, title: 'long', shell, before, shipped })
  }

  // short and medium titles at the user's window size, both columns
  for (const [name, text] of [['short', SHORT_TITLE], ['medium', MEDIUM_TITLE]]) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1000, deviceScaleFactor: 1, mobile: false })
    await sleep(150)
    await setTitle(text)
    await setBefore(true)
    await sleep(80)
    const before = await evalIn(MEASURE)
    await setBefore(false)
    await sleep(80)
    const shipped = await evalIn(MEASURE)
    rows.push({ width: 1920, title: name, shell: null, before, shipped })
  }

  // the ancestor-crumb case: the title keeps the shell's cap (rule is :only-child guarded)
  await setTitle(LONG_TITLE)
  const ancestorPage = buildPage({ title: LONG_TITLE, views: VIEWS_FIVE, ancestors: 2 })
  const ancestorFile = join(OUT, 'probe-title-width-ancestors.html')
  writeFileSync(ancestorFile, ancestorPage, 'utf8')
  await send('Page.navigate', { url: pathToFileURL(ancestorFile).href })
  await sleep(700)
  rows.push({ width: 1920, title: 'ancestors', shell: null, before: null, shipped: await evalIn(MEASURE) })

  // screenshots: the same window, before (220 cap) and shipped
  await send('Page.navigate', { url: pageUrl })
  await sleep(700)
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1000, deviceScaleFactor: 1, mobile: false })
  await setTitle(LONG_TITLE)
  await setBefore(true)
  await sleep(120)
  await shot('title-width-before.png')
  await setBefore(false)
  await sleep(120)
  await shot('title-width-shipped.png')
} finally {
  client.close()
}

writeFileSync(join(OUT, 'probe-title-width.json'), JSON.stringify(rows, null, 1))

const cell = (m) => {
  const c = m?.crumb ?? {}
  const gap = m?.gapChipToTabs
  return `text=${String(c.textBox).padStart(7)} clip=${String(c.truncated).padStart(5)} gap=${String(gap).padStart(7)}`
}
console.log(`window  title    shell(skin off)                                  before(220 cap)                                  shipped(budget)`)
for (const row of rows) {
  console.log(`${String(row.width).padStart(6)}  ${String(row.title).padEnd(7)}  ${cell(row.shell)}  ${cell(row.before)}  ${cell(row.shipped)}`)
}
console.log(`\nwrote ${join(OUT, 'probe-title-width.json')}`)
console.log(`browser ${browser}`)
