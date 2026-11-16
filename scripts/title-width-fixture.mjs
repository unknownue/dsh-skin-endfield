/**
 * Shared fixture for the top-bar title-width probe and its verifier (decor section 15c-quater).
 *
 * WHAT THIS PAGE IS. A faithful reproduction of the conversation header DOM, with the shell's own
 * ConversationRoot stylesheet copied verbatim (tests/fixtures/shell-conversation-root-0.2.2-rc.1.css)
 * and this skin's decor/globals/font sheets read straight out of the BUILT bundle (lib/client.js), so
 * the cascade measured here is the one the app runs. The two facts that matter and are easy to get
 * wrong, both taken from the shell bundle's JSX (audited in tests/out/title-truncation-shell-audit.md):
 *
 *   - the CURRENT session title is a <span class="crumb crumbCurrent">, not a <button>: the stock UA
 *     lays a span out content-box, so the shell's `max-width:220px` caps the TEXT box and the painted
 *     chip is 236px. Rendering it as a button (an earlier scratch probe did) silently moves the cap
 *     to the border box and yields the wrong arithmetic;
 *   - each crumb sits in a span.crumbSeg, and a crumb that is not first carries a span.crumbSep in
 *     the same segment. The skin's title rule is guarded on the title being the ONLY segment
 *     (`:only-child`), which is the top-level conversation; ancestor segments are the subagent case.
 *
 * The page also reproduces the app's frame: a 280px sidebar plus the conversation root, so a
 * viewport width means the same band/title-row width it means on the running GUI at this window
 * size (1920 -> title row 1592, matching the measured live geometry).
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const OUT = join(ROOT, 'tests', 'out')
export const SHELL_CSS = readFileSync(join(ROOT, 'tests', 'fixtures', 'shell-conversation-root-0.2.2-rc.1.css'), 'utf8')
export const OUT_PREFIX = 'an3WzG'

/* ---- the skin's sheets, straight out of the built bundle (same extraction as probe-tabs-narrow) ---- */
const bundle = readFileSync(join(ROOT, 'lib', 'client.js'), 'utf8')
const extract = (name) => {
  const marker = `const ${name} = \``
  const at = bundle.indexOf(marker)
  if (at < 0) throw new Error(`${name} not found in lib/client.js - run the build first`)
  const bodyAt = at + marker.length
  const closeAt = bundle.indexOf('`;', bodyAt)
  if (closeAt < 0) throw new Error(`${name} template literal not closed in lib/client.js`)
  return bundle.slice(bodyAt, closeAt)
}
export const SKIN_DECOR = extract('endfieldDecor')
export const SKIN_GLOBALS = extract('endfieldGlobals')
export const SKIN_FACES = extract('endfieldFontFace')

const FONT_DIR = pathToFileURL(join(ROOT, 'assets', 'fonts')).href

/* Shell dark tokens, with the values this skin resolves where a measurement depends on them. */
const TOKENS = `
  --dsw-alias-bg-base:#191919; --dsw-alias-bg-layer-1:#1F1F22; --dsw-alias-bg-layer-2:#2A2A2A;
  --dsw-alias-bg-layer-3:#35373C; --dsw-alias-border-l1:#2E2E2E; --dsw-alias-border-l2:#35373C;
  --dsw-alias-border-l3:#424242; --dsw-alias-border-l4:#B3B3B3;
  --dsw-alias-label-primary:#F2F2F2; --dsw-alias-label-secondary:#D9D9D9;
  --dsw-alias-label-tertiary:#999999; --dsw-alias-label-caption:#808080;
  --dsw-alias-brand-primary:#FFFA00; --dsw-alias-state-business-primary:#009DFF;
  --dsw-alias-state-success-primary:#22C55E; --dsw-alias-state-warn-primary:#F5C542;
  --dsw-alias-state-error-primary:#D0021B; --dsw-alias-link:#92C9FF;
  --dsw-alias-interactive-bg-hover:rgba(255,255,255,.08); --dsw-alias-tooltip-bg:#1a1a1a;
  --dsw-radius-md:12px; --dsw-radius-lg:16px;
  --dsh-frame-leading-clearance:0px;
`

/** Long enough to overflow the measured budget at every width the probe sweeps. */
export const LONG_TITLE = '\u5206\u6790\u4f1a\u8bdd\u9876\u90e8\u680f\u6807\u9898\u5728\u88ab\u622a\u65ad\u65f6\u662f\u5426\u8fd8\u6709\u7a7a\u4f59\u7a7a\u95f4\u4ee5\u53ca\u8fd9\u662f\u5916\u58f3\u8fd8\u662f\u76ae\u80a4\u8bbe\u7f6e\u8fd9\u662f\u4e00\u6761\u7528\u6765\u89e6\u53d1\u7701\u7565\u53f7\u7684\u8d85\u957f\u4f1a\u8bdd\u6807\u9898'
/** The width a real generated title has: ~34 mixed characters, 669px of text measured live. */
export const MEDIUM_TITLE = 'Analyze why the session title clips while the header row still has free space'
/** Short control: the crumb must hug its text, never grow to the budget. */
export const SHORT_TITLE = 'Tab row fix'

export const VIEWS_FOUR = ['Chat', 'Trajectory', 'Tasks', 'Papers']
export const VIEWS_FIVE = ['Chat', 'Trajectory', 'Files', 'Tasks', 'Papers']

const chip = (label) => `<button class="chip">${label}</button>`
const icon = (label) => `<button class="icon" aria-label="${label}"></button>`

/**
 * The skin's pre-fix state: the shell's own cap, restored on the same selector the fix uses so the
 * comparison is one property, not two different pages.
 */
export const BEFORE_CSS = `
  body header[class*='_header'] [class*='crumbs'] > [class*='crumbSeg']:only-child [class*='crumbCurrent'] {
    max-width: 220px;
  }
`

/**
 * Build the fixture page.
 *
 * @param {object} options
 * @param {string} [options.title]      the session title text
 * @param {string[]} [options.views]    the view units in the tab row (Chat / Trajectory / ...)
 * @param {number} [options.ancestors]  extra ancestor crumb segments in front of the title
 * @param {boolean} [options.before]    restore the shell's own 220px cap on the title (the state
 *                                      this skin shipped before decor 15c-quater)
 */
export function buildPage({ title = LONG_TITLE, views = VIEWS_FIVE, ancestors = 0, before = false } = {}) {
  const p = OUT_PREFIX
  const segments = []
  for (let i = 0; i < ancestors; i += 1) {
    segments.push(`<span class="${p}_crumbSeg"><button type="button" class="${p}_crumb ${p}_crumbSubagent">Parent session ${i + 1}</button></span>`)
  }
  segments.push(
    `<span class="${p}_crumbSeg">${ancestors > 0 ? `<span class="${p}_crumbSep">/</span>` : ''}`
    + `<span class="${p}_crumb ${p}_crumbCurrent">${title}</span></span>`,
  )
  const tabs = views.map((label, index) => (
    `<button type="button" role="tab" aria-selected="${index === 0}"`
    + ` class="${p}_tab${index === 0 ? ` ${p}_tabActive` : ''}"><span class="${p}_tabLabel">${label}</span></button>`
  )).join('')

  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${SKIN_FACES.replaceAll('/skin-endfield/fonts/', `${FONT_DIR}/`)}
  html,body{margin:0;padding:0;height:100%}
  body{${TOKENS} background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary);
       font-family:var(--dsw-font-family,"Segoe UI",system-ui,"Microsoft YaHei",sans-serif); font-size:14px; overflow:hidden}
  #stage{display:flex;width:100vw;height:100vh}
  #sidebar{flex:0 0 280px;background:#1F1F22}
  #main{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}
  .chip{font:inherit;font-size:12px;line-height:16px;background:0 0;color:var(--dsw-alias-label-secondary);
        border:1px solid var(--dsw-alias-border-l3);padding:4px 8px;border-radius:0;white-space:nowrap}
  .icon{width:22px;height:22px;background:var(--dsw-alias-label-tertiary);border:0;padding:0}
  button,input,select,textarea{font-family:inherit}
  ${SHELL_CSS}
</style>
<style id="skin-globals">${SKIN_GLOBALS}</style>
<style id="skin-decor">${SKIN_DECOR}</style>
${before ? `<style id="probe-before">${BEFORE_CSS}</style>` : ''}
</head>
<body data-ds-dark-theme="true">
<div id="stage">
  <div id="sidebar"></div>
  <div id="main" class="${p}_root" data-rightbar-collapsed="true">
    <header class="${p}_header" data-window-drag>
      <div class="${p}_headerLeading" data-conversation-header-leading></div>
      <div class="${p}_titleRow">
        <div class="${p}_titleCluster">
          <nav class="${p}_crumbs" aria-label="session hierarchy">${segments.join('')}</nav>
          <div class="${p}_headerActions"><div data-slot="conversation.session.header.actions">
            ${chip('Agent Team')}${chip('Standard mode')}${icon('refresh')}
          </div></div>
        </div>
        <div class="${p}_headerUtilities">${icon('more')}</div>
        <div class="${p}_headerCorner" data-conversation-header-corner>${icon('avatar')}</div>
      </div>
      <div class="${p}_tabs">
        <div class="${p}_viewTabs" role="tablist" data-conversation-tabs>${tabs}</div>
        <div class="${p}_viewsMoreAnchor"><button type="button" class="icon ${p}_viewsMore" aria-label="more views"></button></div>
      </div>
    </header>
    <div class="${p}_body"></div>
  </div>
</div>
</body></html>`
}

/** The measurement, shared by the probe and the verifier. Returns plain numbers. */
export const MEASURE = `(() => {
  const header = document.querySelector('header[class*="_header"]')
  if (!header) return { missing: 'header' }
  const box = (el) => {
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { l: +r.left.toFixed(1), r: +r.right.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }
  }
  const crumb = header.querySelector("[class*='crumbCurrent']")
  const cluster = header.querySelector("[class*='titleCluster']")
  const actions = header.querySelector("[class*='headerActions']")
  const titleRow = header.querySelector("[class*='titleRow']")
  const tablist = header.querySelector("[role='tablist']")
  const cs = crumb ? getComputedStyle(crumb) : null
  const tabs = tablist ? [...tablist.querySelectorAll('[role=tab]')] : []
  const segs = header.querySelectorAll("[class*='crumbs'] > [class*='crumbSeg']")
  return {
    viewport: window.innerWidth,
    titleRow: box(titleRow),
    cluster: box(cluster),
    clusterMaxWidth: cluster ? getComputedStyle(cluster).maxWidth : null,
    segCount: segs.length,
    crumb: crumb ? {
      box: box(crumb),
      maxWidth: cs.maxWidth,
      // The crumb is a span (content-box): text = painted box minus the 8px side paddings.
      textBox: +(crumb.clientWidth - 16).toFixed(1),
      scrollWidth: crumb.scrollWidth,
      truncated: crumb.scrollWidth > crumb.clientWidth + 1,
      text: (crumb.textContent || '').trim(),
      textLength: (crumb.textContent || '').trim().length,
      before: getComputedStyle(crumb, '::before').content,
      ruleWidth: getComputedStyle(crumb, '::after').content === 'none' ? null : parseFloat(getComputedStyle(crumb, '::after').width),
      position: cs.position,
      overflow: cs.overflow,
    } : null,
    actions: box(actions),
    chips: actions ? [...actions.querySelectorAll('[data-slot] > *')].map((c) => box(c)) : [],
    tablist: box(tablist),
    tabCount: tabs.length,
    tabs: tabs.map((t) => ({ text: (t.textContent || '').trim(), box: box(t) })),
    // The chips may not reach the view-tab row's opaque band: this is the invariant the title budget
    // is built on. Positive = clear.
    gapChipToTabs: actions && tablist ? +(tablist.getBoundingClientRect().left - actions.getBoundingClientRect().right).toFixed(1) : null,
    gapTitleRowRightToTabs: tablist && titleRow ? +(titleRow.getBoundingClientRect().right - tablist.getBoundingClientRect().left).toFixed(1) : null,
  }
})()`

/** Toggle the two skin sheets on/off (the stock-shell baseline needs them off). */
export const SKIN_TOGGLE = (on) => `(() => {
  for (const id of ['skin-globals', 'skin-decor']) {
    const el = document.getElementById(id)
    if (el) el.disabled = ${on ? 'false' : 'true'}
  }
  return true
})()`

/**
 * Resolve the browser to drive: BROWSER_PATH wins, then the usual Chrome install, then PATH.
 * The live checks in this repo default to a bare 'chrome'; the offline probes run on machines
 * without the Chrome bin directory on PATH, so this keeps them self-contained.
 */
export function resolveBrowser() {
  const candidates = [
    process.env.BROWSER_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean)
  for (const candidate of candidates) {
    if (candidate === 'chrome') return candidate
    if (existsSync(candidate)) return candidate
  }
  return 'chrome'
}
