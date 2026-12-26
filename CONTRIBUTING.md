# Contributing

Bug reports, components and fixes are welcome. Be kind and keep it about the work.

## Set up

Install Blood 0.0.24 (see the [README](README.md#quick-start)), then:

```sh
blood pkg fetch
blood check
blood test registry gallery cli
blood run gallery.main
```

## Add a component

1. Create `registry/src/<name>.blood` starting with `/// @component <name> | <Category> | <description>` and, if it uses others, `/// @needs a b`.
2. Add `demo_<name>` to a `gallery/src/demos_*.blood` file.
3. Run `python3 scripts/gen.py`, `blood test registry gallery cli`, `blood lint`.
4. On macOS, re-render the previews (see the README) and commit them.

Categories: Foundation, Actions, Forms, Overlays, Feedback, Data display, Layout, Navigation, Charts, Icons.

## Add an icon

Add `name|path` to `scripts/icons.txt` (grid 24x24; commands are listed in `registry/src/icon.blood`), then run `sh scripts/gen-icons.sh && python3 scripts/gen.py`. Draw your own paths.

## Pull requests

- One change per pull request.
- Commit the generated files; CI fails if they are stale.
- Components stay controlled: state lives in the app, changes arrive as messages.
- Take colors from `Theme`, never hard-code them.
