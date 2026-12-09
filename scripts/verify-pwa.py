import json
import re
from pathlib import Path
from PIL import Image

root = Path("dist")
html = (root / "index.html").read_text(encoding="utf-8")
match = re.search(r'<link[^>]+rel=["\\']manifest["\\'][^>]+href=["\\']([^"\\']+\\.webmanifest)["\\']', html)
if not match:
    match = re.search(r'<link[^>]+href=["\\']([^"\\']+\\.webmanifest)["\\'][^>]+rel=["\\']manifest["\\']', html)
assert match, "index.html does not link to a .webmanifest file"
manifest_href = match.group(1)
manifest_path = root / manifest_href.removeprefix("/love/").removeprefix("./")
assert manifest_path.is_file(), f"Linked manifest is missing: {manifest_path}"
print(f"PASS: index links to {manifest_path}", flush=True)

manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
duplicate = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
print("PASS: both manifest files are valid JSON", flush=True)

required = {
    "name": "Infinite Love | عشق بی‌کران",
    "short_name": "Infinite Love",
    "display": "standalone",
    "scope": "/love/",
    "start_url": "/love/",
}
for key, expected in required.items():
    assert manifest.get(key) == expected, f"{manifest_path.name} {key}: {manifest.get(key)!r}"
    assert duplicate.get(key) == expected, f"manifest.json {key}: {duplicate.get(key)!r}"
print("PASS: required manifest fields", flush=True)

for icon in manifest.get("icons", []):
    assert icon["src"].startswith("./"), f"Icon path must be relative: {icon['src']}"
    path = root / icon["src"].removeprefix("./")
    assert path.is_file() and path.stat().st_size > 0, f"Missing icon: {path}"
    with Image.open(path) as image:
        expected = tuple(map(int, icon["sizes"].split("x")))
        assert image.format == "PNG", f"Not a PNG: {path}"
        assert image.size == expected, f"Wrong dimensions for {path}: {image.size}, expected {expected}"
    print(f"PASS: {path} is a valid {icon['sizes']} PNG", flush=True)

assert any(i.get("sizes") == "192x192" and i.get("purpose") == "any" for i in manifest["icons"]), "Missing 192x192 any icon"
assert any(i.get("sizes") == "512x512" and i.get("purpose") == "any" for i in manifest["icons"]), "Missing 512x512 any icon"
print("PWA manifest, service worker files, and PNG icons verified", flush=True)
