"""Rebuild the offline coordinate reviewer from the PALEOMAP v19o_r1c .gpml and .rot files."""
import argparse
import base64
import gzip
import json
import re
import xml.etree.ElementTree as ET
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.spatial.transform import Rotation, Slerp

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("model", type=Path)
args = parser.parse_args()
gml = "{http://www.opengis.net/gml}"
gp = "{http://www.gplates.org/gplates}"


def time_value(text):
    if "distantPast" in text:
        return 100000
    if "distantFuture" in text:
        return -100000
    return float(text)


def unwrap(element):
    lat, lon = np.fromstring(element.find(".//" + gml + "posList").text, sep=" ").reshape(-1, 2).T
    lon = np.degrees(np.unwrap(np.radians(lon)))
    if abs(lon[-1] - lon[0]) > 300:
        pole = 90 if lat.mean() > 0 else -90
        lat, lon = np.r_[lat, pole, pole], np.r_[lon, lon[-1], lon[0]]
    return np.column_stack((lon, lat))


def make_shapes():
    features = [[0, 0, 0]]
    shapes = []
    for member in ET.parse(next(args.model.glob("*.gpml"))).getroot():
        feature = member[0]
        plate = feature.find(".//" + gp + "reconstructionPlateId//" + gp + "value")
        if plate is None:
            continue
        start, end = [time_value(t.text) for t in feature.find(gml + "validTime").iter(gml + "timePosition")]
        if not end <= 0 <= start:
            continue
        features.append([int(plate.text), start, end])
        for polygon in feature.iter(gml + "Polygon"):
            rings = [unwrap(polygon.find(gml + "exterior"))] + [unwrap(r) for r in polygon.findall(gml + "interior")]
            x, y = rings[0].T
            area = abs(np.sum(x * np.roll(y, -1) - y * np.roll(x, -1))) / 2
            shapes.append((area, len(features) - 1, rings))
    # Encode polygon vertices in millionths of a degree. Preserve holes and wrapped rings.
    polygons = []
    for _, index, rings in sorted(shapes, key=lambda shape: shape[0]):
        encoded = []
        for ring in rings:
            scaled = np.rint(ring * 1e6).astype(int)
            encoded.append(np.diff(scaled, axis=0, prepend=[[0, 0]]).flatten().tolist())
        x, y = rings[0].T
        polygons.append([index, [x.min(), y.min(), x.max(), y.max()], encoded])
    return polygons, features


segments = {}
for line in next(args.model.glob("*.rot")).read_text().splitlines():
    fields = line.partition("!")[0].split()
    if len(fields) < 6:
        continue
    pid, parent = int(fields[0]), int(fields[5])
    if pid in (0, 999):
        continue
    age, lat, lon, angle = map(float, fields[1:5])
    lat, lon = np.radians([lat, lon])
    axis = np.array([np.cos(lat)*np.cos(lon), np.cos(lat)*np.sin(lon), np.sin(lat)])
    seq = segments.setdefault(pid, [])
    if not seq or seq[-1][0] != parent:
        seq.append((parent, {}))
    seq[-1][1][age] = Rotation.from_rotvec(axis * np.radians(angle))


@lru_cache(None)
def rotation(pid, age):
    if pid == 0:
        return Rotation.identity()
    for parent, observations in segments.get(pid, []):
        dates = sorted(observations)
        if dates[0] <= age <= dates[-1]:
            rel = observations.get(age)
            if rel is None:
                i = np.searchsorted(dates, age)
                pair = dates[i-1:i+1]
                rel = Slerp(pair, Rotation.concatenate([observations[t] for t in pair]))(age)
            anchor = rotation(parent, age)
            if anchor is not None:
                return anchor * rel
    return None


def sample(pid, limit, sign):
    # Check rotation breakpoints as well as display dates so unsupported intervals end the trail.
    times = sorted({0, limit, *range(5, int(limit)+1, 5), *(t for t in breakpoints[sign] if 0 < t < limit)})
    stop = 0
    for a, b in zip(times, times[1:]):
        if rotation(pid, sign*(a+b)/2) is None or rotation(pid, sign*b) is None:
            break
        stop = b
    positions = {}
    for age in sorted({*range(5, int(stop)+1, 5), stop} - {0}):
        positions[format(age,'.12g')] = np.round(rotation(pid, sign*age).as_matrix().flatten(), 8).tolist()
    return positions


polygons, features = make_shapes()
breakpoints = {sign: {t*sign for seq in segments.values() for _, obs in seq for t in obs} for sign in [1, -1]}
paths, index = [], {}
for feature in features[1:]:
    pid, start, end = feature
    key = (pid, min(start, 540), min(-end, 250))
    if key not in index:
        index[key] = len(paths)
        paths.append([sample(pid,key[1],1),sample(pid,key[2],-1)])
    feature.append(index[key])
matrices, matrix_ids = [], {}
for pair in paths:
    for side in pair:
        for age, matrix in side.items():
            key = tuple(matrix)
            if key not in matrix_ids:
                matrix_ids[key] = len(matrices)
                matrices.append(matrix)
            side[age] = matrix_ids[key]
data = json.dumps(dict(polygons=polygons,features=features,paths=paths,matrices=matrices),separators=(',',':')).encode()
encoded = base64.b64encode(gzip.compress(data,mtime=0)).decode()
page = Path(__file__).with_name("your-ending.html")
html = re.sub(r'(<script id="atlas" type="text/plain">)[^<]*(</script>)',lambda m:m[1]+encoded+m[2],page.read_text())
page.write_text(html)
