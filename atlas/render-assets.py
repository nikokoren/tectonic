"""Rebuild land anchors and the render-blocking browser bundle from published assets."""
import json
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image

out = Path(sys.argv[1])
here = Path(__file__).parent
manifest_file = out / "manifest.json"
manifest = json.loads(manifest_file.read_text())
manifest["referenceCities"] = json.loads((here.parent / "trials/neighbours/cities.json").read_text())
manifest["futureCaptions"] = json.loads(subprocess.check_output(
    ["node", here / "future-stories.mjs", out / "model.json"]))
for direction, layers in [("past", manifest["maps"]), ("future", manifest.get("futureMaps", {}))]:
    candidates = json.loads(subprocess.check_output(["node", here / "reference-points.mjs", out / "model.json", direction]))
    for age, layer in layers.items():
        layer["anchors"] = []
        with Image.open(out / layer["file"]) as image:
            w, h = image.size
            for anchor in candidates.get(age, []):
                x = int((anchor["lon"] + 180) * w / 360) % w
                y = min(h - 1, int((90 - anchor["lat"]) * h / 180))
                if all(image.getpixel((i % w, j)) == 2 for i in range(x-1, x+2)
                       for j in range(max(0, y-1), min(h, y+2))):
                    layer["anchors"].append(dict(name=anchor["name"], lat=round(anchor["lat"], 5),
                                                  lon=round(anchor["lon"], 5)))
manifest_file.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")))

# Serve one classic script. Its execution participates in the browser's page load.
parts = ["(() => {", "if (window.tectonicAtlasV2) return;"]
for name in ("model.mjs", "narrator.mjs", "client.mjs"):
    source = (out / name).read_text()
    if name == "client.mjs":
        source = source[source.index("export function createAtlas"):]
    parts.append(re.sub(r"^export ", "", source, flags=re.MULTILINE))
parts.append("const root = new URL('./', document.currentScript.src);")
args = ",\n".join((out / f).read_text() for f in ("manifest.json", "model.json", "stories.json"))
parts.append("window.tectonicAtlasV2 = {visibleLabels, atlas:createAtlas(root," + args + ")};\n})();")
(out / "render-v2.js").write_text("\n".join(parts))
