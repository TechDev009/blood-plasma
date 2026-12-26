const view = document.getElementById('view')
const catalog = await fetch('catalog.json').then(r => r.json())
const components = catalog.components
const byName = new Map(components.map(c => [c.name, c]))

const themeButton = document.getElementById('theme')
let theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
function applyTheme() {
  document.documentElement.dataset.theme = theme
  themeButton.textContent = theme === 'dark' ? 'Light' : 'Dark'
}
themeButton.onclick = () => {
  theme = theme === 'dark' ? 'light' : 'dark'
  localStorage.setItem('theme', theme)
  applyTheme()
  route()
}
applyTheme()

// On GitHub Pages the repository follows from the address.
const pages = location.hostname.match(/^([\w-]+)\.github\.io$/)
if (pages) {
  const repo = document.getElementById('repo')
  repo.href = `https://github.com/${pages[1]}/${location.pathname.split('/')[1]}`
  repo.hidden = false
}

function h(tag, props = {}, ...children) {
  const el = Object.assign(document.createElement(tag), props)
  el.append(...children.flat().filter(x => x !== null && x !== undefined))
  return el
}

function code(text) {
  const copy = h('button', { type: 'button', textContent: 'Copy' })
  copy.onclick = async () => {
    await navigator.clipboard.writeText(text)
    copy.textContent = 'Copied'
    setTimeout(() => (copy.textContent = 'Copy'), 1200)
  }
  return h('pre', {}, h('code', { textContent: text }), copy)
}

const demo = (c, extra = '') => h('div', { className: 'wide' }, h('iframe', {
  className: `demo ${extra}`, loading: 'lazy', title: `${c.name} live demo`,
  src: `demo.html?page=${c.demo}&theme=${theme}`,
}))

const card = c => h('a', { className: 'card', href: `#/components/${c.name}` },
  h('strong', { textContent: c.name }), h('p', { textContent: c.description }))

function grouped(list) {
  const groups = Map.groupBy(list, c => c.category)
  return [...groups].flatMap(([name, items]) => [h('h3', { textContent: name }), h('div', { className: 'grid' }, items.map(card))])
}

function home() {
  const charts = components.filter(c => c.category === 'Charts' && c.name !== 'chart_core').length
  const stat = (n, label) => h('div', {}, h('b', { textContent: n }), h('span', { textContent: label }))
  return [
    h('section', { className: 'hero' },
      h('h1', { textContent: 'Components you own, for Blood.' }),
      h('p', { className: 'lead', textContent: 'Buttons to sankey charts. Copy the source into your project, change anything, run it natively or in the browser.' }),
      h('div', { className: 'actions' },
        h('a', { className: 'btn primary', href: '#/docs', textContent: 'Get started' }),
        h('a', { className: 'btn', href: '#/components', textContent: 'Browse components' })),
      h('div', { className: 'stats' }, stat(components.length, 'components'), stat(charts, 'chart types'), stat(catalog.icons.length, 'icons'), stat(9, 'palettes'))),
    h('h2', { textContent: 'Live, compiled from Blood to WebAssembly' }),
    demo(byName.get('line_chart')),
    h('h2', { textContent: 'Pick a theme' }),
    demo(byName.get('theme')),
  ]
}

function docs() {
  return [
    h('h1', { textContent: 'Get started' }),
    h('p', { className: 'lead', textContent: 'Needs Blood 0.0.24. Blood is pre-alpha, so pin that version.' }),
    h('h2', { textContent: '1. Build the CLI' }),
    code('git clone <this repository> plasma-ui\ncd plasma-ui\nblood build cli.main -o ~/.blood/bin/plasma'),
    h('h2', { textContent: '2. Add components to your app' }),
    code('cd my-app\nplasma add button card line_chart'),
    h('p', { textContent: 'Sources land in ./plasma as a local package, with everything they need. Existing files are kept unless you pass --force.' }),
    h('h2', { textContent: '3. Depend on it' }),
    code('Package {\n    name: "my-app"\n    entry: "my-app.main"\n    deps: [\n        Dep { name: "plasma", source: .Path { path: "plasma" } }\n        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }\n    ]\n}'),
    code('blood pkg lock'),
    h('h2', { textContent: '4. Use it' }),
    code('fn draw(s: State, mut v: ui.View<Msg>) {\n    let t = plasma.Theme.of(.Crimson, true)\n    v.col("root", ui.Box { h: .Fill, gap: 12.0 }) { mut v =>\n        plasma.button(mut v, "save", "Save", t, .Primary, .Md, Msg.Save)\n    }\n}'),
    h('h2', { textContent: 'Theming' }),
    h('p', { textContent: 'Theme is a plain struct of colors and a radius. Start from a palette, then change any field.' }),
    code('let t = plasma.Theme.of(.Zinc, false)\nt.primary = plasma.hex(0x0ea5e9)\nt.radius = 4.0'),
    h('h2', { textContent: 'Good to know' }),
    h('ul', {},
      h('li', { textContent: 'Components are controlled: you keep the state and handle the messages.' }),
      h('li', { textContent: 'Emit dialogs, sheets and toasts last, inside a stack that fills the window.' }),
      h('li', { textContent: 'Browser text is measured approximately by ui.web, so leave some room around labels.' }),
      h('li', { textContent: 'Passwords are shown as dots only while not being edited: ui has no masked field yet.' })),
  ]
}

function componentPage(c) {
  const index = components.indexOf(c)
  const [prev, next] = [components[index - 1], components[index + 1]]
  const usage = c.usage.replace(/^pub fn demo_\w+\(.*\n/, '').replace(/\n\}\n$/, '').replace(/^ {4}/gm, '')
  return [
    h('h3', { textContent: c.category }),
    h('h1', { textContent: c.name }),
    h('p', { className: 'lead', textContent: c.description }),
    c.demo === null ? null : demo(c, c.name === 'icons' || c.name === 'calendar' || c.name === 'date_picker' ? 'tall' : ''),
    h('h2', { textContent: 'Install' }),
    code(`plasma add ${c.name}`),
    c.needs.length ? h('p', { textContent: `Also copies what it needs: ${c.needs.join(', ')}.` }) : null,
    c.usage ? [h('h2', { textContent: 'Usage' }), code(usage)] : null,
    h('h2', { textContent: 'Source' }),
    h('details', {}, h('summary', { textContent: `plasma/src/${c.name}.blood` }), code(c.source)),
    h('div', { className: 'pager' },
      prev ? h('a', { className: 'btn', href: `#/components/${prev.name}`, textContent: `← ${prev.name}` }) : h('span'),
      next ? h('a', { className: 'btn', href: `#/components/${next.name}`, textContent: `${next.name} →` }) : h('span')),
  ]
}

function componentList() {
  const search = h('input', { type: 'search', placeholder: 'Search components', ariaLabel: 'Search components' })
  const results = h('div', {}, grouped(components))
  search.oninput = () => {
    const q = search.value.trim().toLowerCase()
    results.replaceChildren(...grouped(components.filter(c => `${c.name} ${c.description}`.toLowerCase().includes(q))))
  }
  return [h('h1', { textContent: 'Components' }), search, results]
}

// The icon mini-language (see icon.blood) is SVG path syntax plus O, A and R shapes.
function iconSvg(path) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) svg.setAttribute(k, v)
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

function icons() {
  const search = h('input', { type: 'search', placeholder: `Search ${catalog.icons.length} icons`, ariaLabel: 'Search icons' })
  const grid = h('div', { className: 'icons' })
  const fill = () => {
    const q = search.value.trim().toLowerCase()
    grid.replaceChildren(...catalog.icons.filter(([name]) => name.includes(q)).map(([name, path]) => {
      const b = h('button', { type: 'button', title: 'Copy name' }, iconSvg(path), h('span', { textContent: name }))
      b.onclick = async () => {
        await navigator.clipboard.writeText(name)
        b.lastChild.textContent = 'copied'
        setTimeout(() => (b.lastChild.textContent = name), 900)
      }
      return b
    }))
  }
  search.oninput = fill
  fill()
  return [h('h1', { textContent: 'Icons' }), h('p', { className: 'lead', textContent: 'Stroke icons on a 24 grid. Click one to copy its name.' }),
    code('plasma.icon(mut v, "i", "rocket", 20.0, t.fg)'), search, grid]
}

function chartsPage() {
  const list = components.filter(c => c.category === 'Charts' && c.name !== 'chart_core')
  return [h('h1', { textContent: 'Charts' }), h('p', { className: 'lead', textContent: `${list.length} chart types drawn with vector strokes. Open one for the live demo and source.` }),
    demo(byName.get('bar_chart')), h('h2', { textContent: 'All charts' }), h('div', { className: 'grid' }, list.map(card))]
}

function route() {
  const [section = '', name] = location.hash.replace(/^#\/?/, '').split('/')
  const page = section === 'components' && byName.has(name) ? componentPage(byName.get(name))
    : section === 'components' ? componentList()
    : section === 'docs' ? docs()
    : section === 'charts' ? chartsPage()
    : section === 'icons' ? icons()
    : home()
  view.replaceChildren(...page.flat().filter(Boolean))
  for (const a of document.querySelectorAll('.top nav a')) {
    a.toggleAttribute('aria-current', a.getAttribute('href') === `#/${section}`)
  }
  scrollTo(0, 0)
}
addEventListener('hashchange', route)
route()
