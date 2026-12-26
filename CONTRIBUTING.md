# Contributing

## Add a component

1. Create `registry/src/<name>.blood` starting with `/// @component <name> | <Category> | <description>` and, if it uses others, `/// @needs a b`.
2. Add `demo_<name>` to a `gallery/src/demos_*.blood` file.
3. Run `python3 scripts/gen.py`, `blood test registry gallery cli`, `blood lint`.

Categories: Foundation, Actions, Forms, Overlays, Feedback, Data display, Layout, Navigation, Charts, Icons.

## Add an icon

Add `name|path` to `scripts/icons.txt` (grid 24x24; commands are listed in `registry/src/icon.blood`), then run `sh scripts/gen-icons.sh && python3 scripts/gen.py`. Draw your own paths.
