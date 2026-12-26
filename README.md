<div align="center">

# Blood Plasma

**Copy-in UI components, charts and icons for the [Blood](https://github.com/anomalyco/blood) language.**

One source, native desktop and WebAssembly. You own the code.

[![CI](https://github.com/TechDev009/blood-plasma/actions/workflows/ci.yml/badge.svg)](https://github.com/TechDev009/blood-plasma/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-e5484d)](LICENSE)
[![Blood 0.0.24](https://img.shields.io/badge/blood-0.0.24-e5484d)](https://github.com/anomalyco/blood)

[Live site](https://techdev009.github.io/blood-plasma/) · [Components](#components) · [Quick start](#quick-start) · [Contributing](CONTRIBUTING.md)

<img src="docs/dashboard.png" alt="A dashboard built from Blood Plasma components: sidebar, stat cards, area chart, donut chart, data table and activity feed">

</div>

## Why Blood Plasma

- **You own it.** `plasma add` copies plain `.blood` files into your project. Change anything.
- **Broad.** 122 components, including 23 chart types, plus 203 stroke icons.
- **Themed by one struct.** 9 palettes, light and dark. Change any color or the radius.
- **Two targets.** The same code renders natively through `ui` and in the browser through `ui.web`.
- **Controlled.** You keep the state and handle the messages. No hidden stores.

Blood is pre-alpha and so is Blood Plasma. Pin **Blood 0.0.24**.

## Quick start

### 1. Install Blood and the CLI

```sh
curl -fsSL -o install.sh https://raw.githubusercontent.com/anomalyco/blood/v0.0.24/tools/install/install.sh
sh install.sh --version 0.0.24
export PATH="$HOME/.blood/bin:$PATH"
```

```sh
git clone https://github.com/TechDev009/blood-plasma.git
cd blood-plasma
blood pkg fetch
blood build cli.main -o ~/.blood/bin/plasma
```

### 2. Create an app

`my-app/package.blood`:

```blood
Package {
    name: "myapp"
    entry: "myapp.main"
    deps: [
        Dep { name: "plasma", source: .Path { path: "plasma" } }
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
    ]
}
```

`my-app/src/main.blood`:

```blood
namespace myapp

pub struct State {
    pub saves: u64 = 0
}

pub enum Msg {
    Save
}

pub fn on(mut s: State, move msg: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg> {
    match move msg {
        .Save => s.saves += 1
    }
    move cmds
}

pub fn draw(s: State, mut v: ui.View<Msg>) {
    let t = plasma.Theme.of(.Crimson, true)
    let page = v.style(ui.Style { bg: .Some(t.bg), color: .Some(t.fg), pad: ui.Insets.all(24.0) })
    v.col("root", ui.Box { h: .Fill, gap: 12.0, style: page }) { mut v =>
        plasma.button(mut v, "save", "Save", t, .Primary, .Md, Msg.Save)
        plasma.muted(mut v, "count", "Saved ${s.saves} times", t)
        plasma.line_chart(mut v, "sales", ["Jan", "Feb", "Mar", "Apr"], [3.0, 7.0, 5.0, 9.0], 1, true, 420.0, 200.0, t)
    }
}

pub fn main() -> u8 {
    provide { ui.WindowHost } { ui.run("My app", 560.0, 420.0, State {}, draw, on) }
}
```

### 3. Add the components and run

```sh
cd my-app
plasma add button line_chart
blood pkg lock
blood run myapp.main
```

`plasma add` also copies what those two need (`theme`, `core`, `icon`, `chart_core`, `icons`) and writes `workspace.blood` if you have none.

## CLI

| Command | What it does |
|---|---|
| `plasma list` | Show every component by category |
| `plasma add <name>...` | Copy components and their dependencies |
| `plasma add --all` | Copy everything |
| `--dir <path>` | Target folder, default `plasma` |
| `--force` | Overwrite files you have edited. Without it they are kept |

## Components

Each name links to its source, which is exactly what `plasma add` copies.

<!-- components:start -->
| Category | Components |
|---|---|
| Actions (11) | [button](registry/src/button.blood), [button_group](registry/src/button_group.blood), [copy_button](registry/src/copy_button.blood), [fab](registry/src/fab.blood), [icon_button](registry/src/icon_button.blood), [segmented_control](registry/src/segmented_control.blood), [speed_dial](registry/src/speed_dial.blood), [split_button](registry/src/split_button.blood), [toggle](registry/src/toggle.blood), [toggle_group](registry/src/toggle_group.blood), [toolbar](registry/src/toolbar.blood) |
| Forms (26) | [calendar](registry/src/calendar.blood), [checkbox](registry/src/checkbox.blood), [checkbox_group](registry/src/checkbox_group.blood), [color_picker](registry/src/color_picker.blood), [combobox](registry/src/combobox.blood), [date_picker](registry/src/date_picker.blood), [file_input](registry/src/file_input.blood), [filter_chips](registry/src/filter_chips.blood), [form_field](registry/src/form_field.blood), [input](registry/src/input.blood), [input_group](registry/src/input_group.blood), [input_otp](registry/src/input_otp.blood), [knob](registry/src/knob.blood), [label](registry/src/label.blood), [multi_select](registry/src/multi_select.blood), [number_input](registry/src/number_input.blood), [password_input](registry/src/password_input.blood), [radio_group](registry/src/radio_group.blood), [range_slider](registry/src/range_slider.blood), [rating](registry/src/rating.blood), [search_input](registry/src/search_input.blood), [select](registry/src/select.blood), [slider](registry/src/slider.blood), [switch](registry/src/switch.blood), [tag_input](registry/src/tag_input.blood), [time_picker](registry/src/time_picker.blood) |
| Overlays (10) | [alert_dialog](registry/src/alert_dialog.blood), [command](registry/src/command.blood), [context_menu](registry/src/context_menu.blood), [dialog](registry/src/dialog.blood), [drawer](registry/src/drawer.blood), [dropdown_menu](registry/src/dropdown_menu.blood), [hover_card](registry/src/hover_card.blood), [popover](registry/src/popover.blood), [sheet](registry/src/sheet.blood), [tooltip](registry/src/tooltip.blood) |
| Feedback (11) | [alert](registry/src/alert.blood), [banner](registry/src/banner.blood), [callout](registry/src/callout.blood), [circular_progress](registry/src/circular_progress.blood), [empty](registry/src/empty.blood), [loading_dots](registry/src/loading_dots.blood), [notification_center](registry/src/notification_center.blood), [progress](registry/src/progress.blood), [skeleton](registry/src/skeleton.blood), [spinner](registry/src/spinner.blood), [toast](registry/src/toast.blood) |
| Data display (24) | [activity_feed](registry/src/activity_feed.blood), [animated_number](registry/src/animated_number.blood), [avatar](registry/src/avatar.blood), [avatar_group](registry/src/avatar_group.blood), [badge](registry/src/badge.blood), [carousel](registry/src/carousel.blood), [chat](registry/src/chat.blood), [chat_bubble](registry/src/chat_bubble.blood), [code_block](registry/src/code_block.blood), [countdown](registry/src/countdown.blood), [data_table](registry/src/data_table.blood), [description_list](registry/src/description_list.blood), [diff_viewer](registry/src/diff_viewer.blood), [item](registry/src/item.blood), [kanban](registry/src/kanban.blood), [kbd](registry/src/kbd.blood), [leaderboard](registry/src/leaderboard.blood), [pricing_card](registry/src/pricing_card.blood), [stat_card](registry/src/stat_card.blood), [status_dot](registry/src/status_dot.blood), [table](registry/src/table.blood), [terminal_log](registry/src/terminal_log.blood), [timeline](registry/src/timeline.blood), [tree_view](registry/src/tree_view.blood) |
| Layout (9) | [accordion](registry/src/accordion.blood), [aspect_ratio](registry/src/aspect_ratio.blood), [bento_grid](registry/src/bento_grid.blood), [card](registry/src/card.blood), [collapsible](registry/src/collapsible.blood), [page_header](registry/src/page_header.blood), [resizable](registry/src/resizable.blood), [scroll_area](registry/src/scroll_area.blood), [separator](registry/src/separator.blood) |
| Navigation (7) | [breadcrumb](registry/src/breadcrumb.blood), [menubar](registry/src/menubar.blood), [navbar](registry/src/navbar.blood), [pagination](registry/src/pagination.blood), [sidebar](registry/src/sidebar.blood), [stepper](registry/src/stepper.blood), [tabs](registry/src/tabs.blood) |
| Charts (23) | [area_chart](registry/src/area_chart.blood), [bar_chart](registry/src/bar_chart.blood), [box_plot](registry/src/box_plot.blood), [bullet_chart](registry/src/bullet_chart.blood), [candlestick_chart](registry/src/candlestick_chart.blood), [combo_chart](registry/src/combo_chart.blood), [contribution_graph](registry/src/contribution_graph.blood), [donut_chart](registry/src/donut_chart.blood), [funnel_chart](registry/src/funnel_chart.blood), [gauge_chart](registry/src/gauge_chart.blood), [heatmap](registry/src/heatmap.blood), [histogram](registry/src/histogram.blood), [horizontal_bar_chart](registry/src/horizontal_bar_chart.blood), [line_chart](registry/src/line_chart.blood), [pie_chart](registry/src/pie_chart.blood), [polar_area_chart](registry/src/polar_area_chart.blood), [radar_chart](registry/src/radar_chart.blood), [radial_bar_chart](registry/src/radial_bar_chart.blood), [sankey_chart](registry/src/sankey_chart.blood), [scatter_chart](registry/src/scatter_chart.blood), [sparkline](registry/src/sparkline.blood), [treemap](registry/src/treemap.blood), [waterfall_chart](registry/src/waterfall_chart.blood) |
| Icons (1) | [icon](registry/src/icon.blood) |
<!-- components:end -->

## Charts

<img src="docs/charts.png" alt="Bar, line, candlestick, radar, treemap, gauge, sankey, heatmap and funnel charts">

## Theming

```blood
let t = plasma.Theme.of(.Zinc, false)   // Zinc Slate Stone Crimson Rose Orange Emerald Blue Violet
t.primary = plasma.hex(0x0ea5e9)
t.radius = 4.0
```

<img src="docs/showcase-light.png" alt="Forms, team list, donut chart, calendar and chat in the light theme">

## In the browser

Components run unchanged under `ui.web`; [web/src/web.blood](web/src/web.blood) shows the host exports. One setting differs: `ui.web` does not paint field placeholders, so turn on

```blood
t.draw_hints = true
```

## Status

| Target | State |
|---|---|
| macOS, native | Built, tested and rendered |
| Web (WebAssembly) | Checked in a Chromium-based browser. Safari and Firefox untested |
| Linux, native | Untested |
| Windows, native | Untested |

Known limits:

- `ui.web` draws no triangles or native icons, so icons and charts are stroke-drawn.
- `ui.web` measures text approximately; the site build widens the text clip to compensate.
- `ui` has no masked text field: `password_input` is read-only while hidden.
- `context_menu` opens on a normal click, because desktop `ui` delivers only the left button.
- Accessibility has not been audited. Components built from plain containers may lack screen reader names.

## Develop

| Task | Command |
|---|---|
| Gallery app | `blood run gallery.main` |
| Tests | `blood test registry gallery cli` |
| Regenerate after adding a component or icon | `sh scripts/gen-icons.sh && python3 scripts/gen.py` |
| Website into `dist/` (needs `wasm-ld`) | `sh scripts/build-site.sh` |
| Serve it | `python3 -m http.server 4178 --directory dist` |
| Re-render previews and screenshots (macOS, Pillow) | `blood build gallery.main -o dist/gallery && python3 scripts/shots.py` |

| Folder | Holds |
|---|---|
| `registry/` | The components, one file each |
| `gallery/` | One demo per component, plus full screens in `blocks.blood` |
| `cli/` | `plasma`, with the registry embedded |
| `web/` | WebAssembly exports for the website |
| `site/` | Static website |

The website deploys with [pages.yml](.github/workflows/pages.yml): set the repository's Pages source to "GitHub Actions". Pushing a `v*` tag runs [release.yml](.github/workflows/release.yml), which attaches `plasma` binaries to a GitHub release.

## License

[MIT](LICENSE). The website bundles the browser host from Blood's `ui.web` package under Blood's MIT license.

Blood Plasma is an independent project and is not affiliated with Anomaly.
