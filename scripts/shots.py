#!/usr/bin/env python3
"""Renders the website previews, README screenshots and social card (macOS only).

Run after changing a component or demo; the images are committed because CI
runs on Linux. Needs Pillow and `dist/gallery` (blood build gallery.main -o dist/gallery).
"""
import json
import pathlib
import subprocess
import tempfile

from PIL import Image, ImageChops, ImageDraw, ImageFont

root = pathlib.Path(__file__).resolve().parent.parent
out = root / "site/shots"
out.mkdir(exist_ok=True)


def frame(png, webp):
    """Zooms to the content, keeping 3:2 and at most a 2x enlargement."""
    image = Image.open(png).convert("RGB")
    width, height = image.size
    box = ImageChops.difference(image, Image.new("RGB", image.size, image.getpixel((0, 0)))).getbbox()
    if box:
        left, top, right, bottom = box
        w = max((right - left) * 1.16, (bottom - top) * 1.16 * 1.5, width / 2)
        w = min(w, width)
        h = w / 1.5
        x = min(max((left + right - w) / 2, 0), width - w)
        y = min(max((top + bottom - h) / 2, 0), height - h)
        image = image.crop((round(x), round(y), round(x + w), round(y + h)))
    image.resize((720, 480), Image.LANCZOS).save(webp, quality=90, method=6)


def render(tmp, page, *flags):
    png = pathlib.Path(tmp) / "shot.png"
    png.unlink(missing_ok=True)
    run = subprocess.run([root / "dist/gallery", "--shot", str(page), *flags, "--headless-render", png, "--frames", "24"],
                         capture_output=True, timeout=60)
    return png if run.returncode == 0 and png.exists() else None


def screen(tmp, block, name, *flags):
    """A full screen from blocks.blood, trimmed to its content plus an even margin."""
    image = Image.open(render(tmp, demo_count + block, *flags)).convert("RGB")
    paper = image.getpixel((0, 0))
    left, top, right, bottom = ImageChops.difference(image, Image.new("RGB", image.size, paper)).getbbox()
    margin = 32
    image = image.crop((max(left - margin, 0), max(top - margin, 0), min(right + margin, image.width), min(bottom + margin, image.height)))
    image.thumbnail((1760, 1760), Image.LANCZOS)
    image.save(root / "docs" / f"{name}.png", optimize=True)
    return image


def social(dashboard):
    """The 1280x640 card shown when the repository or site is shared."""
    card = Image.new("RGB", (1280, 640), (9, 9, 11))
    preview = dashboard.copy()
    preview.thumbnail((1080, 1080), Image.LANCZOS)
    card.paste(preview, (100, 262))
    draw = ImageDraw.Draw(card)
    font = "/System/Library/Fonts/Helvetica.ttc"
    draw.text((100, 70), "Blood Plasma", font=ImageFont.truetype(font, 76, index=1), fill=(250, 250, 250))
    draw.text((100, 170), "Copy-in UI components and charts for Blood", font=ImageFont.truetype(font, 34), fill=(229, 72, 77))
    card.save(root / "site/social.png", optimize=True)


catalog = json.loads((root / "site/catalog.json").read_text())
done, failed = 0, []
demo_count = sum(c["demo"] is not None for c in catalog["components"])
for c in catalog["components"]:
    if c["demo"] is None:
        continue
    with tempfile.TemporaryDirectory() as tmp:
        png = render(tmp, c["demo"])
        if not png:
            failed.append(c["name"])
            continue
        frame(png, out / f"{c['name']}.webp")
    done += 1
print(f"{done} previews, failed: {failed}")

with tempfile.TemporaryDirectory() as tmp:
    social(screen(tmp, 1, "dashboard"))
    screen(tmp, 2, "charts")
    screen(tmp, 0, "showcase-light", "--light")
print("README screenshots and social card written")
