import {decodeModel, makeRoute} from "./model.mjs";
import {selectJourney} from "./narrator.mjs";

export async function loadAtlas(base = new URL("./", import.meta.url)) {
  const root = new URL("./", base);
  const read = async file => {
    const response = await fetch(new URL(file, root));
    if (!response.ok) throw new Error("Atlas fetch failed for " + file + " (" + response.status + ")");
    return response.json();
  };
  const manifest = await read("manifest.json");
  const [encoded, stories] = await Promise.all([read(manifest.model), read(manifest.stories)]);
  return createAtlas(root, manifest, encoded, stories);
}

export function createAtlas(root, manifest, encoded, stories) {
  const model = decodeModel(encoded);
  const byAge = {};
  for (const story of stories) byAge[story.age] ??= story;

  const cityTracks = new Map();
  function referenceCities(future) {
    if (!cityTracks.has(future)) {
      cityTracks.set(future, (manifest.referenceCities || []).map(([name, lat, lon]) => {
        const steps = makeRoute(model, lat, lon, future)?.steps || [];
        return {name, lat, lon, byAge:new Map(steps.map(p => [p.age, p]))};
      }));
    }
    return cityTracks.get(future);
  }

  return {manifest, stories, journey(lat, lon, future = false, locationName = "") {
    const route = makeRoute(model, lat, lon, future);
    if (!route) return null;
    const captions = selectJourney(route, byAge, referenceCities(future), manifest.futureCaptions, locationName);
    const stops = route.steps.map((point, i) => {
      const layer = geography(manifest, point.age, future);
      return {...point, caption: captions[i], geography: layer,
        mapUrl: layer.file ? new URL(layer.file, root).href : null};
    });
    return {...route, steps: stops};
  }};
}

export function geography(manifest, age, future) {
  if (future && age > 0) return manifest.futureMaps?.[age] ?? {kind: "scenario-positions", age, anchors: []};
  return manifest.maps[age] ?? {kind: "position-only", age, anchors: []};
}

// Pick the most face-on verified anchor per name, leaving room at the limb for a leader.
export function visibleLabels(layer, centerLat, centerLon) {
  const rad = Math.PI / 180, center = centerLat * rad;
  const best = new Map();
  for (const anchor of layer.anchors) {
    const lat = anchor.lat * rad;
    const facing = Math.sin(center) * Math.sin(lat)
      + Math.cos(center) * Math.cos(lat) * Math.cos((anchor.lon - centerLon) * rad);
    if (facing > 0.25 && facing > (best.get(anchor.name)?.facing ?? 0))
      best.set(anchor.name, {...anchor, facing});
  }
  return [...best.values()].sort((a, b) => b.facing - a.facing);
}
