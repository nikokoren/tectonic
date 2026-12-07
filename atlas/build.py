"""Build a static release. Requires Python 3, GDAL, NumPy, Pillow and Node 18+."""
import argparse
import base64
import gzip
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
import urllib.request
from pathlib import Path
from zipfile import ZipFile

import numpy as np
from osgeo import gdal, ogr, osr
from PIL import Image

HERE = Path(__file__).resolve().parent
PROTO = HERE.parent / "prototypes"
WIDTH, HEIGHT = 720, 360
SOURCES = {
    "coasts.zip": ("https://zenodo.org/records/7994000/files/paleocoastlines_v7_shapefiles.zip",
                   "acf1a1416a8026511d003220b646f904"),
    "elevation.zip": ("https://zenodo.org/records/5460860/files/Scotese_Wright_2018_Maps_1-88_1degX1deg_PaleoDEMS_nc.zip",
                      "77147998623ab039d86ff3e0b5e40344"),
}


def source(cache, name):
    url, digest = SOURCES[name]
    path = cache / name
    if not path.exists():
        with tempfile.NamedTemporaryFile(dir=cache) as tmp, urllib.request.urlopen(url + "?download=1", timeout=120) as response:
            shutil.copyfileobj(response, tmp)
            tmp.flush()
            if hashlib.md5(Path(tmp.name).read_bytes()).hexdigest() != digest:
                raise ValueError(f"Download checksum mismatch for {name}")
            shutil.copyfile(tmp.name, path)
    if hashlib.md5(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Cached checksum mismatch for {name}")
    return path.resolve()


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False))


def coast_grid(archive, age):
    image = gdal.GetDriverByName("MEM").Create("", WIDTH, HEIGHT, 1, gdal.GDT_Byte)
    image.SetGeoTransform((-180, 360 / WIDTH, 0, 90, 0, -180 / HEIGHT))
    srs = osr.SpatialReference()
    srs.ImportFromEPSG(4326)
    image.SetProjection(srs.ExportToWkt())
    for category, value in [("CM", 1), ("CS", 2)]:
        path = f"/vsizip/{archive}/{category}/{age}Ma_{category}_v7.shp"
        shapes = ogr.Open(path)
        gdal.RasterizeLayer(image, [1], shapes.GetLayer(), burn_values=[value])
    return image.ReadAsArray()


def relief_grid(archive, member, scratch):
    # The source contains node-registered global, one-degree grids. Resample to
    # cell centres before applying sea level so the edge wraps at 180 degrees.
    path = Path(scratch) / "relief.nc"
    path.write_bytes(archive.read(member))
    dataset = gdal.Translate("", str(path), format="MEM", projWin=[-180, 90, 180, -90],
                             width=WIDTH, height=HEIGHT, resampleAlg="bilinear")
    heights = dataset.ReadAsArray()
    if not np.isfinite(heights).all():
        raise ValueError(f"Missing elevations in {member}")
    return np.where(heights > 0, 2, np.where(heights >= -1400, 1, 0)).astype("uint8")


def write_model_and_stories(out):
    html = (PROTO / "your-ending.html").read_text()
    packed = re.search(r'<script id="atlas" type="text/plain">([^<]+)</script>', html)[1]
    model = json.loads(gzip.decompress(base64.b64decode(packed)))
    model["portlandFinalRoute"] = json.loads(re.search(r"^const portlandFinalRoute=(.+);$", html, re.M)[1])
    write_json(out / "model.json", model)
    stories = []
    for section in re.split("^## ", (HERE.parent / "docs/science-stories.md").read_text(), flags=re.M)[1:]:
        heading, body, refs, *_ = section.strip().split("\n\n")
        age, title = re.fullmatch(r"(\d+) million years ago · (.+)", heading).groups()
        match = re.search(r"^<!-- story (.+) -->$", section, re.M)
        meta = json.loads(match[1]) if match else {}
        sources = re.findall(r"\[([^]]+)\]\((https://\S+?)\)(?= · |$)", refs)
        if not sources:
            raise ValueError(f"Missing source for {heading}")
        stories.append(dict(age=int(age), title=title, body=body, sources=sources,
                            **({"id": "s" + age} | meta)))
    if len({s["id"] for s in stories}) != len(stories):
        raise ValueError("Duplicate story IDs")
    write_json(out / "stories.json", stories)
    narrator = (PROTO / "narrator.js").read_text()
    (out / "narrator.mjs").write_text(narrator + "\nexport const {selectJourney, ageLabel} = BeforeHere;\n")


def build(cache, public):
    gdal.UseExceptions()
    ogr.UseExceptions()
    cache.mkdir(parents=True, exist_ok=True)
    coast, dem = [source(cache, name) for name in SOURCES]
    out = public / "atlas/v1"
    (out / "maps").mkdir(parents=True, exist_ok=True)
    write_model_and_stories(out)
    candidates = json.loads(subprocess.check_output(["node", HERE / "reference-points.mjs", out / "model.json"]))
    maps = {}
    with ZipFile(coast) as z, ZipFile(dem) as elevation, tempfile.TemporaryDirectory() as scratch:
        dates = {int(m[1]) for name in z.namelist() if (m := re.fullmatch(r"CS/(\d+)Ma_CS_v7.shp", name))}
        levels = {float(m[1]): name for name in elevation.namelist()
                  if (m := re.search(r"_(\d+(?:\.\d+)?)Ma\.nc$", name))}
        for age in range(0, 541, 5):
            if age in dates:
                kind, grid = "coastline", coast_grid(coast, age)
            else:
                kind, grid = "elevation-estimate", relief_grid(elevation, levels[age], scratch)
            if set(np.unique(grid)) != {0, 1, 2}:
                raise ValueError(f"Unexpected global map at {age} Ma")
            anchors = []
            for p in candidates.get(str(age), []):
                x = int((p["lon"] + 180) * WIDTH / 360) % WIDTH
                y = min(HEIGHT - 1, int((90 - p["lat"]) * HEIGHT / 180))
                if np.all(grid[max(0, y-1):y+2, [(x-1) % WIDTH, x, (x+1) % WIDTH]] == 2):
                    anchors.append(dict(name=p["name"], lat=round(p["lat"], 5), lon=round(p["lon"], 5)))
            filename = f"maps/{age}.png"
            image = Image.fromarray(grid, "P")
            image.putpalette([255, 255, 255, 183, 183, 183, 32, 32, 32])
            image.save(out / filename, bits=2, optimize=True)
            maps[age] = dict(age=age, kind=kind, file=filename, anchors=anchors)
    write_json(out / "manifest.json", dict(version=1, model="model.json", stories="stories.json",
               credits="credits.txt", width=WIDTH, height=HEIGHT, maps=maps))
    for file in ("client.mjs", "model.mjs", "credits.txt"):
        shutil.copyfile(HERE / file, out / file)
    shutil.copyfile(HERE / "index.html", public / "index.html")
    shutil.copyfile(HERE / "_headers", public / "_headers")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, default=Path(".atlas-cache"))
    parser.add_argument("--output", type=Path, default=Path("dist"))
    args = parser.parse_args()
    build(args.cache, args.output)
