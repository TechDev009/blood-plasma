# Plasma

Copy-in UI components, charts and icons for the [Blood](https://github.com/anomalyco/blood) language. Native desktop through `ui`, the browser through `ui.web`.

![Plasma gallery](docs/gallery.png)

- 126 components, including 23 chart types and 203 icons
- `plasma add` copies source into your project; you own it
- 9 palettes, light and dark, one plain `Theme` struct
- Needs Blood **0.0.24** (pre-alpha: pin it)

## Use it

```sh
git clone <this repository> plasma-ui
cd plasma-ui
blood build cli.main -o ~/.blood/bin/plasma
```

```sh
cd my-app
plasma list
plasma add button card line_chart
blood pkg lock
```

```blood
fn draw(s: State, mut v: ui.View<Msg>) {
    let t = plasma.Theme.of(.Crimson, true)
    v.col("root", ui.Box { h: .Fill, gap: 12.0 }) { mut v =>
        plasma.button(mut v, "save", "Save", t, .Primary, .Md, Msg.Save)
        plasma.line_chart(mut v, "sales", ["Jan", "Feb"], [3.0, 7.0], 1, true, 420.0, 200.0, t)
    }
}
```

## Develop

| Task | Command |
|---|---|
| Gallery app | `blood run gallery.main` |
| Tests | `blood test registry gallery cli` |
| Regenerate after adding a component or icon | `sh scripts/gen-icons.sh && python3 scripts/gen.py` |
| Website into `dist/` (needs `wasm-ld`) | `sh scripts/build-site.sh` |
| Serve it | `python3 -m http.server 4178 --directory dist` |

| Folder | Holds |
|---|---|
| `registry/` | The components, one file each |
| `gallery/` | One demo per component; also the website's usage snippets |
| `cli/` | `plasma`, with the registry embedded |
| `web/` | WebAssembly exports for the website |
| `site/` | Static website |

The website deploys with `.github/workflows/pages.yml`: set the repository's Pages source to "GitHub Actions".

## Limits

- `ui.web` draws no triangles or native icons, so icons and charts are stroke-drawn.
- `ui.web` measures text approximately; the site build widens the text clip to compensate.
- `ui` has no masked text field: `password_input` is read-only while hidden.
- `context_menu` opens on a normal click; desktop `ui` delivers only the left button.
- Accessibility has not been audited. Components built from plain containers may lack screen reader names.

## License

MIT. The website bundles the browser host from Blood's `ui.web` package, under Blood's MIT license.
