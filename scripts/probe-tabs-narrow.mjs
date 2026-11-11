/**
 * Offline fixture for the header's unit row (Chat / Trajectory / …): does it stay on ONE line as
 * the band narrows?
 *
 * The shell's own header CSS (ConversationRoot.module.css) is copied verbatim from the installed
 * app.asar into the fixture page, and this skin's decor CSS is read out of the built bundle, so the
 * cascade being measured is the one the app runs -- including the two 'flex-wrap: wrap' rules that
 * made the row fold before the fix. Each width is measured BOTH ways in one run: as shipped, and
 * with the pre-fix rules injected as an override (see BEFORE_CSS). Everything else about the page
 * (tokens, fonts, bundled faces) is set up to match the running app; without the sidebar, the
 * emulated width IS the band width.
 *
 * This is the offline half of the proof. The other half is verify-header-tabs-live.mjs, which reads
 * the real row in the running GUI; this probe can be used to rehearse it:
 *   $env:DSH_URL='file:///…/tests/out/probe-tabs-narrow.html'; node scripts/verify-header-tabs-live.mjs
 *
 * Usage: pnpm probe:tabs   (writes tests/out/probe-tabs-narrow.*)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'tests', 'out')
mkdirSync(OUT, { recursive: true })

/* The skin's decor CSS, straight out of the built bundle. */
const bundle = readFileSync(join(ROOT, 'lib', 'client.js'), 'utf8')
const openAt = bundle.indexOf('const endfieldDecor = `')
if (openAt < 0) throw new Error('endfieldDecor template literal not found in lib/client.js')
const bodyAt = bundle.indexOf('`', openAt + 'const endfieldDecor = '.length)
const closeAt = bundle.indexOf('`;', bodyAt + 1)
const decorCss = bundle.slice(bodyAt + 1, closeAt)

/* The shell's own header CSS, verbatim from app.asar (ConversationRoot.module.css). */
const SHELL_CSS = `
.an3WzG_root{background:var(--dsw-alias-bg-base);flex-direction:column;min-width:0;height:100%;display:flex;position:relative}
.an3WzG_header{box-sizing:border-box;border-bottom:.5px solid var(--dsw-alias-border-l3);flex:none;grid-template-columns:auto minmax(0,1fr);min-height:76px;padding:10px 28px 0 20px;display:grid}
.an3WzG_header:where(:not(:has(.an3WzG_tabs))){min-height:0;padding-bottom:10px}
.an3WzG_titleRow{min-height:30px;grid-column:2;align-items:center;gap:0;padding-inline-start:max(0px, calc(var(--dsh-frame-leading-clearance,0px) - 20px));display:flex;container-type:inline-size}
.an3WzG_titleCluster{--title-cluster-fade:20px;min-width:0;margin:-4px calc(-1 * var(--title-cluster-fade)) -4px -4px;padding:4px var(--title-cluster-fade) 4px 4px;mask-image:linear-gradient(to left, transparent calc(.3 * var(--title-cluster-fade)), #000 var(--title-cluster-fade));flex:1;align-items:center;gap:10px;display:flex;overflow:clip}
.an3WzG_titleCluster:has(+.an3WzG_headerUtilities:empty){--title-cluster-fade:8px}
.an3WzG_crumbs{white-space:nowrap;align-items:center;gap:4px;min-width:0;display:flex;overflow:hidden}
.an3WzG_crumbSeg{align-items:center;gap:4px;min-width:0;display:inline-flex}
.an3WzG_crumbSep{color:var(--dsw-alias-label-caption);font-size:14px;line-height:20px}
.an3WzG_crumb{border-radius:var(--dsw-radius-md);max-width:220px;color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap;cursor:pointer;background:0 0;border:none;padding:4px 8px;font-size:14px;line-height:20px;display:inline-block;overflow:hidden}
.an3WzG_crumbCurrent{color:var(--dsw-alias-label-primary);cursor:default;font-weight:500}
.an3WzG_headerActions{flex:none;align-items:center;gap:8px;display:flex}
.an3WzG_headerUtilities{flex:none;align-items:center;gap:8px;margin-left:20px;display:flex}
.an3WzG_headerUtilities:empty{display:none}
.an3WzG_headerCorner{flex:none;align-items:center;margin-left:8px;margin-right:-16px;display:flex}
.an3WzG_headerCorner:empty{display:none}
.an3WzG_tabs{z-index:1;box-sizing:border-box;flex-wrap:wrap;grid-column:1/-1;align-items:flex-start;gap:16px 20px;width:100%;min-width:0;margin-top:10px;padding-left:8px;display:flex;position:relative}
@media (width<=767px){html:not([data-platform]) .an3WzG_tabs{padding-left:0}}
.an3WzG_viewTabs{flex-wrap:wrap;gap:32px;min-width:0;min-height:25px;display:flex}
.an3WzG_tab{--dsh-tab-hit-inline:10px;box-sizing:border-box;min-height:35px;margin:-10px calc(-1 * var(--dsh-tab-hit-inline)) 0;padding:10px var(--dsh-tab-hit-inline) 9px;color:var(--dsw-alias-label-tertiary);cursor:pointer;background:0 0;border:none;font-size:13px;font-weight:500;line-height:16px;position:relative}
.an3WzG_tab:after{content:"";right:var(--dsh-tab-hit-inline);bottom:-1px;left:var(--dsh-tab-hit-inline);background:0 0;border-radius:2px;height:2px;position:absolute}
.an3WzG_tabActive{color:var(--dsw-alias-state-business-primary)}
.an3WzG_tabActive:after{background:var(--dsw-alias-state-business-primary)}
.an3WzG_viewsMoreAnchor{flex:none}
.an3WzG_viewsMore{width:22px;height:22px;color:var(--dsw-alias-label-secondary);margin-top:-3px;padding:0}
.an3WzG_tabLabel{text-overflow:ellipsis;white-space:nowrap;max-width:88px;display:block;overflow:hidden}
.an3WzG_body{flex-direction:column;flex:1;min-height:0;display:flex;position:relative}
`

/* The shell's dark appearance tokens, with the values the SKIN's token layer resolves where a
   measurement depends on them: --dsw-alias-brand-primary is game yellow (#FFFA00) because the skin
   repoints the brand family, and that token is what draws the unit's top line and the /// prefix.
   Getting this wrong is how the live check's brand assertion failed against this fixture before the
   value was corrected here. */
const FONT_DIR = pathToFileURL(join(ROOT, 'assets', 'fonts')).href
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
  --dsw-font-family:"HarmonyOS Sans SC","HarmonyOS Sans",Jost,"Nunito Sans",Poppins,Montserrat,
    system-ui,-apple-system,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
  --dsh-frame-leading-clearance:0px;
`
const FACES = `
  @font-face{font-family:"Jost";src:url("${FONT_DIR}/jost-latin.woff2") format("woff2");font-weight:300 700;font-style:normal}
  @font-face{font-family:"Michroma";src:url("${FONT_DIR}/michroma-latin.woff2") format("woff2");font-weight:400;font-style:normal}
  @font-face{font-family:"JetBrains Mono";src:url("${FONT_DIR}/jetbrains-mono-latin.woff2") format("woff2");font-weight:400 700;font-style:normal}
`

const TABS = ['Chat', 'Trajectory', 'Files', 'Tasks', 'Papers']

const page = `<!doctype html><html><head><meta charset="utf-8"><style>
  ${FACES}
  html,body{margin:0;padding:0;height:100%}
  body{${TOKENS} background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary);
       font-family:var(--dsw-font-family); font-size:14px; overflow:hidden}
  .chip{font:inherit;font-size:12px;background:0 0;color:var(--dsw-alias-label-secondary);
        border:1px solid var(--dsw-alias-border-l3);padding:4px 8px}
  .icon{width:22px;height:22px;background:var(--dsw-alias-label-tertiary);border:0;padding:0}
  /* The app's global sheet: web-frontend/dist/assets/index-*.css */
  button,input,select,textarea{font-family:inherit}
  ${SHELL_CSS}
</style>
<style id="skin-decor">${decorCss}</style>
</head>
<body data-ds-dark-theme="true">
<div class="an3WzG_root" data-rightbar-collapsed="true">
  <header class="an3WzG_header">
    <div class="an3WzG_titleRow">
      <div class="an3WzG_titleCluster">
        <nav class="an3WzG_crumbs" aria-label="session hierarchy">
          <span class="an3WzG_crumbSeg"><button class="an3WzG_crumb">E:\\Workspace</button></span>
          <span class="an3WzG_crumbSeg"><span class="an3WzG_crumbSep">/</span>
            <span class="an3WzG_crumb an3WzG_crumbCurrent">Optimize the small-window tab row</span></span>
        </nav>
        <div class="an3WzG_headerActions"><div data-slot="conversation.session.header.actions">
          <button class="chip">Agent Team</button><button class="chip">2 subagents</button><button class="chip">Background jobs (4)</button>
        </div></div>
      </div>
      <div class="an3WzG_headerUtilities"><button class="icon" aria-label="more"></button></div>
      <div class="an3WzG_headerCorner" data-conversation-header-corner=""><button class="icon" aria-label="avatar"></button></div>
    </div>
    <div class="an3WzG_tabs">
      <div class="an3WzG_viewTabs" role="tablist" data-conversation-tabs="">
${TABS.map((label, index) => `        <button type="button" role="tab" aria-selected="${index === 0}" class="an3WzG_tab${index === 0 ? ' an3WzG_tabActive' : ''}"><span class="an3WzG_tabLabel">${label}</span></button>`).join('\n')}
      </div>
      <div class="an3WzG_viewsMoreAnchor"><button class="icon an3WzG_viewsMore" aria-label="more views"></button></div>
    </div>
  </header>
  <div class="an3WzG_body"></div>
</div>
</body></html>`

const PAGE_FILE = join(OUT, 'probe-tabs-narrow.html')
writeFileSync(PAGE_FILE, page, 'utf8')

const { connectCdp } = await import(pathToFileURL(join(ROOT, 'scripts', 'cdp-pipe.mjs')).href)
const cdp = await connectCdp({ profile: '_chrome-tabs-narrow', args: ['--hide-scrollbars', '--allow-file-access-from-files'] })

const MEASURE = `(() => {
  const header = document.querySelector('header')
  const wrapper = header.querySelector("[class*='_tabs']")
  const list = wrapper.querySelector("[role='tablist']")
  const tabs = [...list.querySelectorAll("[role='tab']")]
  const labels = tabs.map((t) => t.querySelector("[class*='_tabLabel']"))
  const box = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } }
  const tops = [...new Set(tabs.map((t) => Math.round(t.getBoundingClientRect().top)))]
  return {
    viewport: window.innerWidth,
    header: box(header),
    wrapper: box(wrapper),
    wrapperStyle: { display: getComputedStyle(wrapper).display, flexWrap: getComputedStyle(wrapper).flexWrap, paddingRight: getComputedStyle(wrapper).paddingRight },
    list: box(list),
    listStyle: { flexWrap: getComputedStyle(list).flexWrap, maxWidth: getComputedStyle(list).maxWidth },
    rowHeight: Math.round(wrapper.getBoundingClientRect().height),
    distinctTops: tops.length,
    tabs: tabs.map((t, i) => {
      const b = box(t)
      const l = labels[i]
      const lb = box(l)
      return { text: (t.textContent || '').trim(), top: Math.round(b.top), height: Math.round(b.height),
        width: Math.round(b.width), labelWidth: Math.round(lb.width),
        labelClipped: l.scrollWidth > l.clientWidth + 1,
        whiteSpace: getComputedStyle(t).whiteSpace,
        labelWhiteSpace: getComputedStyle(l).whiteSpace }
    }),
    overflowsWrapper: box(list).left < box(wrapper).left - 0.5,
    headerHeight: Math.round(header.getBoundingClientRect().height),
    font: {
      family: getComputedStyle(document.body).fontFamily.slice(0, 48),
      usedByTab: getComputedStyle(tabs[0]).fontFamily.slice(0, 40),
      jostLoaded: document.fonts ? [...document.fonts].some((f) => f.family === 'Jost' && f.status === 'loaded') : null,
      faces: document.fonts ? [...document.fonts].map((f) => f.family + ':' + f.status) : [],
    },
  }
})()`

const WIDTHS = [1920, 1584, 1400, 1300, 1200, 1100, 1088, 1075, 1000, 900, 800, 700, 600, 560, 540, 539, 538, 520, 500]

/**
 * The pre-fix rules, restored as an override so each width can be measured BOTH ways in one run.
 * Everything here is a declaration this fix changed, put back to what the skin shipped before it:
 *   - the shell's two 'flex-wrap: wrap' (the skin had never overridden them);
 *   - the flat 'max-width: calc(100% - 440px)' with no floor;
 *   - the unit's full 46px chrome and its mark (the narrow block is switched off by 'container-type:
 *     normal', which leaves its @container rule without a container to match).
 * '!important' only because this has to beat the sheet's own rules regardless of order -- it is a
 * measurement harness, not a candidate stylesheet.
 */
const BEFORE_CSS = `
  body header[class*='_header'] [class*='_tabs'] { flex-wrap: wrap !important; container-type: normal !important; }
  body header[class*='_header'] [role='tablist'] {
    flex-wrap: wrap !important; min-width: auto !important; max-width: calc(100% - 440px) !important; }
  body header[class*='_header'] [role='tab'] {
    white-space: normal !important; min-width: auto !important; padding-inline: 30px 16px !important; }
  body header[class*='_header'] [role='tab']::after { content: '' !important; }
`

const installBefore = async () => cdp.evalIn(`(() => {
  document.getElementById('probe-before')?.remove()
  const style = document.createElement('style')
  style.id = 'probe-before'
  style.textContent = ${JSON.stringify(BEFORE_CSS)}
  document.head.appendChild(style)
  return true
})()`)
const dropBefore = async () => cdp.evalIn(`(() => { document.getElementById('probe-before')?.remove(); return true })()`)

try {
  await cdp.send('Runtime.enable')
  await cdp.send('Page.enable')
  await cdp.send('Page.navigate', { url: pathToFileURL(PAGE_FILE).href })
  await new Promise((r) => setTimeout(r, 1800))
  await cdp.evalIn('document.fonts ? document.fonts.ready.then(() => true) : true')

  const first = await cdp.evalIn(MEASURE)
  console.log(`fonts: used=${first.font.usedByTab} jostLoaded=${first.font.jostLoaded} faces=${first.font.faces.join(', ')}`)

  const rows = []
  for (const width of WIDTHS) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: false })
    await new Promise((r) => setTimeout(r, 250))
    const after = await cdp.evalIn(MEASURE)
    await installBefore()
    await new Promise((r) => setTimeout(r, 120))
    const before = await cdp.evalIn(MEASURE)
    await dropBefore()
    rows.push({ width, before, after })
  }
  await cdp.send('Emulation.clearDeviceMetricsOverride')
  await new Promise((r) => setTimeout(r, 200))

  const summary = (r) => {
    const tops = r.distinctTops
    const width = Math.round(r.list.width)
    const clipped = r.tabs.filter((t) => t.labelClipped).length
    return `${tops > 1 ? `WRAPPED (${tops} lines)` : 'one line'}, row ${width}px${clipped > 0 ? `, ${clipped} label(s) ellipsized` : ', labels whole'}`
  }
  console.log('\n width | before                                  | after')
  console.log('-------|------------------------------------------|----------------------------------------')
  for (const r of rows) console.log(`${String(r.width).padStart(6)} | ${summary(r.before).padEnd(40)} | ${summary(r.after)}`)

  for (const r of rows) {
    const units = (m) => m.tabs.map((t) => `${t.text}[${t.width}x${t.height}@y${t.top}${t.labelClipped ? ' CLIPPED' : ''}]`).join(' ')
    console.log(`\n=== ${r.width}px  band ${Math.round(r.after.header.width)}x${r.after.headerHeight}  wrapper ${Math.round(r.after.wrapper.width)}  row height ${r.after.rowHeight}`)
    console.log(`    before: tops ${r.before.distinctTops}  ${units(r.before)}`)
    console.log(`    after : tops ${r.after.distinctTops}  ${units(r.after)}`)
  }

  // Two screenshots for the eye: the same 900px band, before and after the fix.
  for (const width of [900, 700]) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 260, deviceScaleFactor: 1, mobile: false })
    await new Promise((r) => setTimeout(r, 300))
    await installBefore()
    await new Promise((r) => setTimeout(r, 150))
    writeFileSync(join(OUT, `probe-tabs-narrow-${width}-before.png`), Buffer.from(await cdp.screenshot(), 'base64'))
    await dropBefore()
    await new Promise((r) => setTimeout(r, 150))
    writeFileSync(join(OUT, `probe-tabs-narrow-${width}.png`), Buffer.from(await cdp.screenshot(), 'base64'))
  }
  writeFileSync(join(OUT, 'probe-tabs-narrow.json'), JSON.stringify(rows, null, 2))
  console.log('\nwrote tests/out/probe-tabs-narrow.{json, -900/-700.png, -900/-700-before.png}')
  console.log('the live check can be rehearsed against this page (it passes end to end, including the')
  console.log('brand-yellow line: this page carries the skin-resolved #FFFA00 the real app paints):')
  console.log(`  $env:DSH_URL='${pathToFileURL(PAGE_FILE).href}'; node scripts/verify-header-tabs-live.mjs`)
} finally {
  cdp.close()
}
