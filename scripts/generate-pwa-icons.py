from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
SOURCE = PUBLIC / "infinite-love-exact.webp"
if not SOURCE.exists():
    raise SystemExit(f"Missing source app icon: {SOURCE}")

image = Image.open(SOURCE).convert("RGB")
image = ImageOps.fit(image, (1024, 1024), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))

for size, filename in ((192, "icon-192.png"), (512, "icon-512.png")):
    icon = image.resize((size, size), Image.Resampling.LANCZOS).convert("RGBA")
    # Smooth full-bleed squircle edge: no white canvas, margins, text, or external shadow.
    scale = 4
    mask = Image.new("L", (size * scale, size * scale), 0)
    draw = ImageDraw.Draw(mask)
    radius = round(size * 0.225 * scale)
    draw.rounded_rectangle((0, 0, size * scale - 1, size * scale - 1), radius=radius, fill=255)
    icon.putalpha(mask.resize((size, size), Image.Resampling.LANCZOS))
    icon.save(PUBLIC / filename, format="PNG", optimize=True)

Image.open(PUBLIC / "icon-192.png").save(PUBLIC / "favicon.png", format="PNG", optimize=True)
print("Generated full-bleed PWA icons: 192x192, 512x512, favicon.png")
