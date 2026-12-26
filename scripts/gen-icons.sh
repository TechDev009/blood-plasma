#!/bin/sh
# Regenerates registry/src/icons.blood from scripts/icons.txt (name|path per line).
set -eu
cd "$(dirname "$0")/.."
out=registry/src/icons.blood
{
  printf '/// @component icons | Icons | Path data for every icon. Generated from scripts/icons.txt.\n'
  printf 'namespace plasma\n\n/// Every icon name, in gallery order.\n'
  printf 'pub const ICON_COUNT: u64 = %s\n\n' "$(grep -c '|' scripts/icons.txt)"
  printf '/// The name of icon `i`, or "" past the end.\npub fn icon_name(i: u64) -> str {\n    match i {\n'
  awk -F'|' 'NF==2 { printf "        %d => \"%s\"\n", n++, $1 }' scripts/icons.txt
  printf '        _ => ""\n    }\n}\n\n'
  printf '/// The path of the icon `name`; unknown names draw a circle.\npub fn icon_path(name: str) -> str {\n    match name {\n'
  awk -F'|' 'NF==2 { printf "        \"%s\" => \"%s\"\n", $1, $2 }' scripts/icons.txt
  printf '        _ => "O 12 12 8"\n    }\n}\n'
} > "$out"
