const view = document.getElementById('view')
const catalog = await fetch('catalog.json').then(r => r.json())
const components = catalog.components
const byName = new Map(components.map(c => [c.name, c]))
const demoCount = components.filter(c => c.demo !== null).length
const charts = components.filter(c => c.category === 'Charts' && c.name !== 'chart_core')
// Shared files that other components pull in, not components themselves.
const HELPERS = ['theme', 'core', 'chart_core', 'icons']
const componentCount = components.filter(c => !HELPERS.includes(c.name)).length
const categories = [...Map.groupBy(components, c => c.category)]

const ACRONYMS = { fab: 'FAB', input_otp: 'Input OTP' }
const title = name => ACRONYMS[name] || name[0].toUpperCase() + name.slice(1).replaceAll('_', ' ')

function h(tag, props = {}, ...children) {
  const el = Object.assign(document.createElement(tag), props)
  el.append(...children.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false))
  return el
}

/* Theme and palette */

const root = document.documentElement
const PALETTES = [[3, 'Crimson'], [4, 'Rose'], [5, 'Orange'], [6, 'Emerald'], [7, 'Blue'], [8, 'Violet'], [0, 'Zinc']]
let theme = localStorage.getItem('theme') || 'dark'
let palette = Number(localStorage.getItem('palette') ?? 3)
const themeButton = document.getElementById('theme')
const stages = new Set()

function applyTheme() {
  root.dataset.theme = theme
  root.dataset.palette = palette
  themeButton.replaceChildren(iconSvg(iconPath(theme === 'dark' ? 'sun' : 'moon')))
  themeButton.ariaLabel = theme === 'dark' ? 'Use light theme' : 'Use dark theme'
  for (const s of document.querySelectorAll('.swatch')) s.ariaPressed = String(Number(s.dataset.swatch) === palette)
  for (const stage of stages) stage.draw()
}
themeButton.onclick = () => {
  theme = theme === 'dark' ? 'light' : 'dark'
  localStorage.setItem('theme', theme)
  applyTheme()
}

const swatches = () => h('div', { className: 'swatches', role: 'group', ariaLabel: 'Palette' }, PALETTES.map(([id, name]) => {
  const b = h('button', { type: 'button', className: 'swatch', title: name, ariaLabel: `${name} palette`, ariaPressed: String(id === palette) })
  b.dataset.swatch = id
  b.onclick = () => {
    palette = id
    localStorage.setItem('palette', id)
    applyTheme()
  }
  return b
}))

/* Live stages: a canvas laid out at a design width, scaled down to fit. */

const BLOCKS = [
  { name: 'Showcase', heights: { 3: 724, 2: 724, 1: 716 } },
  { name: 'Dashboard', heights: { 3: 900, 2: 1230, 1: 1580 } },
  { name: 'Charts', heights: { 3: 960, 2: 948, 1: 948 } },
]
const DESIGN = { 3: 1180, 2: 792, 1: 404 }

function stage(layout, label) {
  const el = h('div', { className: 'stage' })
  const frame = h('iframe', { title: label })
  el.append(frame)
  el.draw = () => {
    const room = el.clientWidth
    if (!room) return
    const { page, width, height, cols } = layout(room)
    const scale = Math.min(1, room / width)
    frame.style.width = `${width}px`
    frame.style.height = `${height}px`
    frame.style.transform = `scale(${scale})`
    frame.style.marginLeft = `${Math.max(0, (room - width * scale) / 2)}px`
    el.style.height = `${height * scale}px`
    const src = `demo.html?page=${page}&theme=${theme}&palette=${palette}&cols=${cols}`
    if (frame.getAttribute('src') !== src) frame.src = src
  }
  stages.add(el)
  new ResizeObserver(() => el.draw()).observe(el)
  return el
}

const blockStage = block => stage(room => {
  const cols = room >= 1000 ? 3 : room >= 640 ? 2 : 1
  return { page: demoCount + block(), width: DESIGN[cols], height: BLOCKS[block()].heights[cols], cols }
}, 'Live screen built from Blood Plasma components')

const TALL = { icons: 540, calendar: 420, date_picker: 420, chart_core: 360 }
const demoStage = c => stage(room => {
  const width = Math.max(room, c.name === 'icons' ? 700 : 600)
  return { page: c.demo, width, height: TALL[c.name] || 440, cols: 3 }
}, `${title(c.name)} live demo`)

/* Code */

const TOKEN = /(\/\/.*$)|("(?:\\.|[^"\\\n])*")|\b(pub|priv|fn|let|mut|move|for|in|if|else|match|struct|enum|namespace|return|const|impl|true|false|break|continue|loop|test|assert)\b|\b(\d+(?:\.\d+)?|0x[0-9a-fA-F]+)\b|\b([A-Z]\w*)\b/gm

function highlight(text) {
  const out = []
  let last = 0
  for (const m of text.matchAll(TOKEN)) {
    const kind = 'csknt'[m.slice(1).findIndex(Boolean)]
    out.push(text.slice(last, m.index), h('span', { className: `tk-${kind}`, textContent: m[0] }))
    last = m.index + m[0].length
  }
  out.push(text.slice(last))
  return out
}

function copyButton(text, label = 'Copy') {
  const b = h('button', { type: 'button', className: 'btn small', textContent: label })
  b.onclick = async () => {
    await navigator.clipboard.writeText(text)
    b.textContent = 'Copied'
    setTimeout(() => (b.textContent = label), 1200)
  }
  return b
}

const code = (text, name = 'blood') => h('div', { className: 'code' },
  h('div', { className: 'code-head' }, h('span', { textContent: name }), copyButton(text)),
  h('pre', { tabIndex: 0 }, h('code', {}, name === 'shell' ? text : highlight(text))))

const command = text => h('div', { className: 'command' }, h('code', { textContent: text }), copyButton(text))

/* Icons: the mini language in icon.blood is SVG path syntax plus O, A and R shapes. */

function iconPath(name) {
  return catalog.icons.find(([n]) => n === name)?.[1] || ''
}

function iconSvg(path) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) svg.setAttribute(k, v)
  let d = ''
  for (const [, op, args] of path.matchAll(/([MLQCZOAR])([^MLQCZOAR]*)/g)) {
    const n = args.trim().split(/\s+/).map(Number)
    if (op === 'O') d += `M${n[0] - n[2]} ${n[1]}a${n[2]} ${n[2]} 0 1 0 ${n[2] * 2} 0a${n[2]} ${n[2]} 0 1 0 ${-n[2] * 2} 0`
    else if (op === 'A') {
      const [cx, cy, r, from, to] = n
      const at = deg => `${cx + r * Math.cos(deg * Math.PI / 180)} ${cy + r * Math.sin(deg * Math.PI / 180)}`
      d += `M${at(from)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${at(to)}`
    } else if (op === 'R') {
      const [x, y, w, ht, r] = n
      d += `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${ht - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - ht}a${r} ${r} 0 0 1 ${r} ${-r}z`
    } else d += op + args
  }
  const node = document.createElementNS(ns, 'path')
  node.setAttribute('d', d)
  svg.append(node)
  return svg
}

/* Pieces */

const shot = (c, alt = '') => c.demo === null
  ? h('div', { className: 'shot-empty', textContent: c.name })
  : h('img', { className: 'shot', src: `shots/${c.name}.webp`, alt, loading: 'lazy', width: 720, height: 480 })

const tile = c => h('a', { className: 'tile', href: `#/components/${c.name}` }, shot(c),
  h('div', { className: 'tile-text' }, h('h3', { textContent: title(c.name) }), h('p', { textContent: c.description })))

const sectionHead = (heading, text) => h('div', { className: 'section-head' }, h('h2', { textContent: heading }), h('p', { className: 'muted', textContent: text }))

function workbench() {
  let block = 0
  const live = blockStage(() => block)
  const tabs = h('div', { className: 'seg', role: 'group', ariaLabel: 'Screen' }, BLOCKS.map((b, i) => {
    const button = h('button', { type: 'button', textContent: b.name, ariaPressed: String(i === 0) })
    button.onclick = () => {
      block = i
      for (const [k, other] of [...tabs.children].entries()) other.ariaPressed = String(k === i)
      live.draw()
    }
    return button
  }))
  return h('section', { className: 'workbench' }, h('div', { className: 'wrap' },
    h('div', { className: 'toolbar' }, tabs, swatches()),
    live,
    h('p', { className: 'stage-note', textContent: 'Not a picture: this is Blood compiled to WebAssembly, drawing to a canvas. Click around.' })))
}

/* Pages */

const COVERS = { Foundation: 'theme', Actions: 'button', Forms: 'calendar', Overlays: 'dialog', Feedback: 'circular_progress', 'Data display': 'pricing_card', Layout: 'bento_grid', Navigation: 'menubar', Charts: 'sankey_chart', Icons: 'icons' }

function home() {
  const sample = byName.get('stat_card')
  const picks = ['rocket', 'bell', 'search', 'heart', 'star', 'zap', 'shield-check', 'git-branch', 'terminal', 'camera', 'globe', 'palette', 'bar-chart', 'calendar', 'inbox', 'settings', 'users', 'trash', 'share', 'bookmark', 'mic', 'moon', 'sun', 'command']
    .filter(iconPath)
  return [
    h('section', { className: 'wrap hero' },
      h('h1', {}, 'Every component.', h('span', { textContent: 'Your source.' })),
      h('div', { className: 'hero-side' },
        h('p', { textContent: `${componentCount} copy-in components, ${charts.length} chart types and ${catalog.icons.length} icons for the Blood language. One codebase, native and in the browser.` }),
        command('plasma add button card line_chart'),
        h('div', { className: 'actions' },
          h('a', { className: 'btn primary', href: '#/docs', textContent: 'Get started' }),
          h('a', { className: 'btn', href: '#/components', textContent: 'Browse components' })))),
    workbench(),
    h('section', { className: 'wrap section' },
      sectionHead('The whole kit', 'Every preview on this site was rendered by the component it shows.'),
      h('div', { className: 'categories' }, categories.map(([name, items]) =>
        h('a', { className: 'category', href: `#/components?${encodeURIComponent(name)}` },
          h('header', {}, h('h3', { textContent: name }), h('span', { textContent: `${items.length} ${items.length === 1 ? 'entry' : 'entries'}` })),
          shot(byName.get(COVERS[name]) || items[0]))))),
    h('section', { className: 'wrap section split' },
      h('div', {},
        sectionHead('The code is yours', 'No package to fight. The CLI copies plain Blood files into your project, with whatever they depend on.'),
        h('ul', { className: 'facts' }, [
          ['Controlled by you', 'You keep the state and handle the messages.'],
          ['Themed by a struct', 'Nine palettes, light and dark. Change any field.'],
          ['One renderer', 'The same source runs on the desktop and as WebAssembly.'],
        ].map(([a, b]) => h('li', {}, h('h3', { textContent: a }), h('p', { textContent: b }))))),
      code(sample.source, `plasma/src/${sample.name}.blood`)),
    h('section', { className: 'wrap section' },
      sectionHead('Icons included', `${catalog.icons.length} stroke icons, drawn by the library itself. No font, no sprite sheet.`),
      h('div', { className: 'icon-strip' }, picks.map(name => h('a', { href: '#/icons', title: name, ariaLabel: name }, iconSvg(iconPath(name)))))),
  ]
}

function sidebar(current) {
  return h('aside', { className: 'side', ariaLabel: 'Components' }, categories.map(([name, items]) => [
    h('h3', { textContent: name }),
    items.map(c => h('a', { href: `#/components/${c.name}`, textContent: title(c.name), ariaCurrent: c.name === current ? 'page' : null })),
  ]))
}

const withSide = (current, ...content) => [h('div', { className: 'docs' }, sidebar(current), h('article', { className: 'article' }, content))]

function componentList(initial) {
  let category = categories.some(([n]) => n === initial) ? initial : 'All'
  const search = h('input', { type: 'search', className: 'field', placeholder: 'Filter by name or description', ariaLabel: 'Filter components' })
  const results = h('div', { className: 'tiles' })
  const chips = h('div', { className: 'chips', role: 'group', ariaLabel: 'Category' })
  const fill = () => {
    const q = search.value.trim().toLowerCase()
    const found = components.filter(c => (category === 'All' || c.category === category) && `${c.name} ${title(c.name)} ${c.description}`.toLowerCase().includes(q))
    results.replaceChildren(...(found.length ? found.map(tile) : [h('p', { className: 'muted', textContent: 'Nothing matches that filter.' })]))
    for (const b of chips.children) b.ariaPressed = String(b.textContent === category)
  }
  chips.append(...['All', ...categories.map(([n]) => n)].map(name => h('button', { type: 'button', textContent: name, onclick: () => { category = name; fill() } })))
  search.oninput = fill
  fill()
  return withSide(null,
    h('div', { className: 'page-head' }, h('h1', { textContent: 'Components' }), h('p', { textContent: `${componentCount} components and ${HELPERS.length} shared helpers. Every one is a file you can copy and edit.` })),
    search, chips, results)
}

function componentPage(c) {
  const index = components.indexOf(c)
  const [prev, next] = [components[index - 1], components[index + 1]]
  const usage = c.usage.replace(/^pub fn demo_\w+\(.*\n/, '').replace(/\n\}\n$/, '').replace(/^ {4}/gm, '')

  let preview = null
  if (c.demo !== null) {
    const live = demoStage(c)
    const source = h('div', { hidden: true }, code(usage, 'usage'))
    const tabs = h('div', { className: 'seg' })
    tabs.append(...['Preview', 'Code'].map((label, i) => h('button', {
      type: 'button', textContent: label, ariaPressed: String(i === 0),
      onclick: () => {
        live.hidden = i === 1
        source.hidden = i === 0
        for (const [k, b] of [...tabs.children].entries()) b.ariaPressed = String(k === i)
        live.draw()
      },
    })))
    preview = h('div', { className: 'preview' }, h('div', { className: 'toolbar' }, tabs, swatches()), live, source)
  }

  const needs = c.needs.map(n => h('a', { href: `#/components/${n}`, textContent: title(n) }))
  return withSide(c.name,
    h('div', { className: 'crumbs' }, h('a', { href: '#/components', textContent: 'Components' }), h('span', { textContent: '/' }),
      h('a', { href: `#/components?${encodeURIComponent(c.category)}`, textContent: c.category })),
    h('div', { className: 'page-head' }, h('h1', { textContent: title(c.name) }), h('p', { textContent: c.description })),
    preview,
    h('h2', { textContent: 'Install' }),
    code(`plasma add ${c.name}`, 'shell'),
    needs.length ? [h('p', { className: 'muted', textContent: 'Also copies what it needs:' }), h('div', { className: 'chips' }, needs)] : null,
    h('h2', { textContent: 'Source' }),
    code(c.source, `plasma/src/${c.name}.blood`),
    h('nav', { className: 'pager', ariaLabel: 'Previous and next' },
      prev && h('a', { href: `#/components/${prev.name}` }, h('small', { textContent: 'Previous' }), title(prev.name)),
      next && h('a', { href: `#/components/${next.name}` }, h('small', { textContent: 'Next' }), title(next.name))))
}

function blocksPage() {
  return [h('section', { className: 'wrap section' }, sectionHead('Blocks', 'Full screens composed from the components, running live. Their source is gallery/src/blocks.blood.')),
    ...BLOCKS.slice(0, 2).map((b, i) => h('section', { className: 'wrap section' }, h('div', { className: 'toolbar' }, h('h3', { textContent: b.name }), swatches()), blockStage(() => i)))]
}

function chartsPage() {
  return [
    h('section', { className: 'wrap section' }, sectionHead('Charts', `${charts.length} chart types drawn with vector strokes. Hover the live ones for values.`),
      h('div', { className: 'toolbar' }, h('span'), swatches()), blockStage(() => 2)),
    h('section', { className: 'wrap section' }, sectionHead('Every chart', 'Open one for its demo and source.'), h('div', { className: 'tiles' }, charts.map(tile))),
  ]
}

function docs() {
  const step = (heading, ...content) => [h('h2', { textContent: heading }), content]
  return withSide(null,
    h('div', { className: 'page-head' }, h('h1', { textContent: 'Get started' }), h('p', { textContent: 'Needs Blood 0.0.24. Blood is pre-alpha, so pin that version.' })),
    step('1. Build the CLI', code('git clone https://github.com/TechDev009/blood-plasma.git\ncd blood-plasma\nblood build cli.main -o ~/.blood/bin/plasma', 'shell')),
    step('2. Add components to your app', code('cd my-app\nplasma add button card line_chart', 'shell'),
      h('p', { textContent: 'Sources land in ./plasma as a local package, with everything they need. Existing files are kept unless you pass --force.' })),
    step('3. Depend on it', code('Package {\n    name: "my-app"\n    entry: "my-app.main"\n    deps: [\n        Dep { name: "plasma", source: .Path { path: "plasma" } }\n        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }\n    ]\n}', 'package.blood'), code('blood pkg lock', 'shell')),
    step('4. Use it', code('fn draw(s: State, mut v: ui.View<Msg>) {\n    let t = plasma.Theme.of(.Crimson, true)\n    v.col("root", ui.Box { h: .Fill, gap: 12.0 }) { mut v =>\n        plasma.button(mut v, "save", "Save", t, .Primary, .Md, Msg.Save)\n    }\n}')),
    step('Theming', h('p', { textContent: 'Theme is a plain struct of colors and a radius. Start from a palette, then change any field.' }),
      code('let t = plasma.Theme.of(.Zinc, false)\nt.primary = plasma.hex(0x0ea5e9)\nt.radius = 4.0')),
    step('Good to know', h('ul', {},
      h('li', { textContent: 'In the browser set theme.draw_hints = true, so inputs paint their own placeholders.' }),
      h('li', { textContent: 'Components are controlled: you keep the state and handle the messages.' }),
      h('li', { textContent: 'Emit dialogs, sheets and toasts last, inside a stack that fills the window.' }),
      h('li', { textContent: 'Browser text is measured approximately by ui.web, so leave some room around labels.' }),
      h('li', { textContent: 'Passwords are shown as dots only while not being edited: ui has no masked field yet.' }))))
}

function iconsPage() {
  const search = h('input', { type: 'search', className: 'field', placeholder: `Search ${catalog.icons.length} icons`, ariaLabel: 'Search icons' })
  const grid = h('div', { className: 'icons' })
  const fill = () => {
    const q = search.value.trim().toLowerCase()
    const found = catalog.icons.filter(([name]) => name.includes(q))
    grid.replaceChildren(...(found.length ? found.map(([name, path]) => {
      const label = h('span', { textContent: name })
      const b = h('button', { type: 'button', title: `Copy "${name}"` }, iconSvg(path), label)
      b.onclick = async () => {
        await navigator.clipboard.writeText(name)
        label.textContent = 'copied'
        setTimeout(() => (label.textContent = name), 900)
      }
      return b
    }) : [h('p', { className: 'muted', textContent: 'No icon by that name.' })]))
  }
  search.oninput = fill
  fill()
  return [h('section', { className: 'wrap section' },
    sectionHead('Icons', 'Stroke icons on a 24 grid. Click one to copy its name.'),
    h('div', { className: 'article' }, code('plasma.icon(mut v, "i", "rocket", 20.0, t.fg)'), search, grid))]
}

/* Search dialog */

const dialog = document.getElementById('palette')
const query = document.getElementById('query')
const results = document.getElementById('results')
const entries = [
  ...['docs', 'components', 'blocks', 'charts', 'icons'].map(p => ({ label: title(p), kind: 'Page', hash: `#/${p}` })),
  ...components.map(c => ({ label: title(c.name), kind: c.category, hash: `#/components/${c.name}`, extra: `${c.name} ${c.description}` })),
  ...catalog.icons.map(([name]) => ({ label: name, kind: 'Icon', copy: name })),
]
let shown = []
let active = 0

function select(i) {
  active = (i + shown.length) % shown.length || 0
  for (const [k, li] of [...results.children].entries()) li.ariaSelected = String(k === active)
  results.children[active]?.scrollIntoView({ block: 'nearest' })
}

function run(entry) {
  dialog.close()
  if (entry.copy) navigator.clipboard.writeText(entry.copy)
  else location.hash = entry.hash
}

function search() {
  const q = query.value.trim().toLowerCase()
  const rank = e => e.label.toLowerCase().startsWith(q) ? 0 : e.label.toLowerCase().includes(q) ? 1 : 2
  shown = entries.filter(e => `${e.label} ${e.extra || ''}`.toLowerCase().includes(q)).sort((a, b) => q ? rank(a) - rank(b) : 0).slice(0, 40)
  results.replaceChildren(...shown.map((e, i) => h('li', { role: 'option', onclick: () => run(e), onmousemove: () => i !== active && select(i) },
    h('span', { textContent: e.label }), h('span', { textContent: e.copy ? 'Icon, copy name' : e.kind }))))
  select(0)
}

function openSearch() {
  if (dialog.open) return
  query.value = ''
  search()
  dialog.showModal()
}
document.getElementById('search').onclick = openSearch
query.oninput = search
query.onkeydown = e => {
  if (e.key === 'ArrowDown') select(active + 1)
  else if (e.key === 'ArrowUp') select(active - 1)
  else if (e.key === 'Enter' && shown[active]) run(shown[active])
  else return
  e.preventDefault()
}
dialog.onclick = e => e.target === dialog && dialog.close()
addEventListener('keydown', e => {
  const typing = e.target.matches?.('input, textarea')
  if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
    e.preventDefault()
    openSearch()
  }
})

/* Router */

// On GitHub Pages the repository follows from the address.
const host = location.hostname.match(/^([\w-]+)\.github\.io$/)
if (host) {
  const repo = document.getElementById('repo')
  repo.href = `https://github.com/${host[1]}/${location.pathname.split('/')[1]}`
  repo.hidden = false
}

function route() {
  const [path, filter] = location.hash.replace(/^#\/?/, '').split('?')
  const [section = '', name] = path.split('/')
  stages.clear()
  const page = section === 'components' && byName.has(name) ? componentPage(byName.get(name))
    : section === 'components' ? componentList(filter && decodeURIComponent(filter))
    : section === 'docs' ? docs()
    : section === 'blocks' ? blocksPage()
    : section === 'charts' ? chartsPage()
    : section === 'icons' ? iconsPage()
    : home()
  view.replaceChildren(...page)
  for (const live of stages) live.draw()
  for (const a of document.querySelectorAll('.top nav a')) {
    if (a.getAttribute('href') === `#/${section}`) a.ariaCurrent = 'page'
    else a.removeAttribute('aria-current')
  }
  scrollTo(0, 0)
  view.querySelector('.side [aria-current]')?.scrollIntoView({ block: 'center' })
  scrollTo(0, 0)
}
addEventListener('hashchange', route)
applyTheme()
route()
