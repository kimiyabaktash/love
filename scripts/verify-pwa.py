import json
import re
from pathlib import Path
from urllib.parse import urlparse
from PIL import Image

DIST = Path("dist")
BASE_PATH = "/love/"


def fail(message):
    raise AssertionError(message)


def resolve_public_path(value):
    """Resolve a manifest/HTML asset URL against the GitHub Pages subpath."""
    parsed = urlparse(value)
    if parsed.scheme or parsed.netloc:
        fail(f"Expected a local asset URL, got: {value}")
    path = parsed.path
    if path.startswith(BASE_PATH):
        path = path[len(BASE_PATH):]
    else:
        path = path.lstrip("/")
        path = path.removeprefix("./")
    resolved = DIST / path
    if not resolved.is_file() or resolved.stat().st_size == 0:
        fail(f"Referenced asset is missing or empty: {value} -> {resolved}")
    return resolved


html_path = DIST / "index.html"
if not html_path.is_file() or html_path.stat().st_size == 0:
    fail("dist/index.html is missing or empty")
html = html_path.read_text(encoding="utf-8")

manifest_match = re.search(
    r'<link\b[^>]*rel="manifest"[^>]*href="([^"]+)"',
    html,
    re.IGNORECASE,
)
if not manifest_match:
    # Also accept href before rel, as permitted by HTML.
    manifest_match = re.search(
        r'<link\b(?=[^>]*rel="manifest")(?=[^>]*href="([^"]+)")[^>]*>',
        html,
        re.IGNORECASE,
    )
if not manifest_match:
    fail("index.html does not link to a web app manifest")

linked_manifest = resolve_public_path(manifest_match.group(1))
# Vite may fingerprint the linked manifest into dist/assets/; resolve the
# actual href from index.html rather than assuming a fixed output filename.
print(f"PASS: index.html links to {linked_manifest}", flush=True)

manifest_paths = [
    linked_manifest,
    DIST / "manifest.json",
    DIST / "manifest.webmanifest",
]
manifests = {}
for path in manifest_paths:
    if not path.is_file() or path.stat().st_size == 0:
        fail(f"Required manifest is missing or empty: {path}")
    try:
        manifests[path.name] = json.loads(path.read_text(encoding="utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        fail(f"{path.name} is not valid UTF-8 JSON: {error}")
print("PASS: both manifest files contain valid UTF-8 JSON", flush=True)

required_fields = ("name", "short_name", "start_url", "scope", "display", "icons")
reference = manifests[linked_manifest.name]
for filename, manifest in manifests.items():
    for field in required_fields:
        if field not in manifest or manifest[field] in (None, "", []):
            fail(f"{filename} is missing required field: {field}")
    if not isinstance(manifest["name"], str) or not isinstance(manifest["short_name"], str):
        fail(f"{filename}: name and short_name must be strings")
    if manifest["display"] != "standalone":
        fail(f"{filename}: expected display='standalone', got {manifest['display']!r}")
    if manifest["scope"] not in (BASE_PATH, "./"):
        fail(f"{filename}: scope must cover the /love/ Pages subpath, got {manifest['scope']!r}")
    if manifest["start_url"] not in (BASE_PATH, "./", BASE_PATH + "?source=pwa"):
        fail(f"{filename}: start_url must resolve inside /love/, got {manifest['start_url']!r}")
    if not isinstance(manifest["icons"], list) or not manifest["icons"]:
        fail(f"{filename}: icons must be a non-empty array")
    # Keep the two published manifest variants in sync without imposing an
    # English-only or ASCII-only name assertion.
    for field in required_fields:
        if manifest[field] != reference[field]:
            fail(f"{filename}: {field} differs from {linked_manifest.name}")
print("PASS: required fields, Persian/Unicode names, and /love/ URLs", flush=True)

icons = reference["icons"]
for icon in icons:
    if not isinstance(icon, dict):
        fail(f"Invalid icon entry: {icon!r}")
    for field in ("src", "sizes", "type"):
        if not icon.get(field):
            fail(f"Icon entry is missing {field}: {icon!r}")
    if not icon["src"].startswith("./"):
        fail(f"Icon path must be relative to the manifest: {icon['src']}")
    if icon["type"] != "image/png":
        fail(f"Expected PNG icon declaration for generated app icons: {icon['src']}")
    icon_path = resolve_public_path(icon["src"])
    try:
        expected_size = tuple(int(part) for part in icon["sizes"].split("x"))
    except (TypeError, ValueError):
        fail(f"Invalid icon dimensions: {icon['sizes']!r}")
    with Image.open(icon_path) as image:
        if image.format != "PNG":
            fail(f"Not a PNG: {icon_path}")
        if image.size != expected_size:
            fail(f"Wrong dimensions for {icon_path}: {image.size}, expected {expected_size}")
        image.verify()
    print(f"PASS: {icon_path} is a valid {icon['sizes']} PNG", flush=True)

for size in ("192x192", "512x512"):
    if not any(icon.get("sizes") == size and icon.get("purpose") == "any" for icon in icons):
        fail(f"Missing {size} any-purpose icon")

for pattern in (
    r'<link\b[^>]*rel="apple-touch-icon"[^>]*href="([^"]+)"',
    r'<link\b[^>]*rel="icon"[^>]*href="([^"]+)"',
):
    match = re.search(pattern, html, re.IGNORECASE)
    if match:
        resolve_public_path(match.group(1))

for worker in ("sw.js", "service-worker.js"):
    path = DIST / worker
    if not path.is_file() or path.stat().st_size == 0:
        fail(f"Required service worker is missing or empty: {path}")

print("PWA manifests, HTML asset paths, service workers, and PNG icons verified", flush=True)

# --- Update-path guards (1.0.315.0): stuck old profiles must upgrade.
workers = {}
for worker in ("sw.js", "service-worker.js"):
    workers[worker] = (DIST / worker).read_text(encoding="utf-8")
if workers["sw.js"] != workers["service-worker.js"]:
    fail("sw.js and service-worker.js must stay identical")
sw = workers["sw.js"]
for needle, why in (
    ("infinite-love-pwa-v315", "cache name must be bumped with the release"),
    ("event.waitUntil(self.skipWaiting())", "install must be instant, never gated on shell download"),
    ("clientVersion(client)", "activation must navigate clients not on this version"),
    ("migrateReusableAssets", "downloaded banners must migrate to the new cache"),
    ("GET_VERSION", "the page must be able to ask the worker its version"),
    ("searchParams.set('love-release'", "shell fetches must bypass the 600s Pages CDN cache"),
    ("dropOldCachesWhenShellComplete", "old caches drop only once the new shell is complete"),
):
    if needle not in sw:
        fail(f"service worker missing {needle!r}: {why}")
if "warmAppShell" in sw:
    fail("install must not warm/gate on the shell download (stuck-profile root cause)")
if not (DIST / "rescue.html").is_file():
    fail("rescue.html must be published")
version = json.loads((DIST / "version.json").read_text(encoding="utf-8"))["version"]
for asset in ("assets/index.js", "assets/index.css"):
    if f"{asset}?v={version}" not in html:
        fail(f"index.html must reference {asset} with the release version query")
if version not in sw:
    fail(f"service worker version comment must match version.json ({version})")
print("PASS: update path guards (instant install, client navigation, rescue page)", flush=True)
