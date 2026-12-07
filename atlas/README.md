# Static atlas v1

The deployable site lives in `public/`. All coordinates use the same files. The client matches a modern point to a model region, rotates it through time and calls the approved narrator for each stop. A location stays in the client. A refresh needs no geology API, account or per-install database.

## Use from a renderer

Import `loadAtlas` and `visibleLabels` from the hosted `/atlas/v1/client.mjs`. Its default base is the directory containing the module. Cache the returned atlas within the render session.

```js
const atlas = await loadAtlas();
const route = atlas.journey(48.1374, 11.5755);
if (route) {
  const stop = route.steps[4];
  const {age, lat, lon, mapUrl, caption, geography} = stop;
  const trail = route.steps.slice(0, 5);
  const labels = visibleLabels(geography, lat, lon);
}
```

Use a third argument of `true` for the future scenario. Both directions start at age zero and use positive elapsed ages. Invalid coordinates throw a RangeError. An unmatched coordinate returns null. A matched modern region with no movement has a single stop with an ending caption. The 54 Ma Portland ending is scoped to the reviewed example coordinates. Adjacent places follow their matched region.

## Geography

| Map kind | Renderer behaviour |
| --- | --- |
| coastline | Draw the dated Kocsis and Scotese land and continental margin polygons. |
| elevation-estimate | Draw land above model sea level from the nominally dated one-degree Scotese and Wright grid. Mark the map as an elevation estimate. |
| position-only | At an irregular endpoint without a same-date map, draw the graticule, pin and trail. |
| scenario-positions | Draw the graticule, scenario pin and optional trail. Indicate the future is a scenario. |

There are 109 five-million-year stops from 0 to 540 Ma. Eighty-one have a polygon map and 28 have an elevation estimate. The two archives describe the past and present. The v19o_r1c rotations reach up to 250 Ma into one possible future, depending on the region. All `mapUrl` values resolve relative to the release, and position-only layers return null. Render `caption.title` and `caption.body` at each stop.

Maps are 720 by 360 equirectangular PNGs, north up. The top-left corner is 180° W, 90° N. At the antimeridian wrap longitude. Pixel values are ocean (white), submerged continental margin (grey) and land (dark). The grey band extends to the modeled 1,400 m depth contour. Local environment and distance-to-shore captions require separate shore observations. The general coordinate path currently draws from dated science, position, movement and endpoint observations. The catalogue retains same-age story alternatives and their sources. The narrator uses the first at each age as in the reviewer.

Reference sites travel with the model. The build rejects anchors outside the interior of mapped land, and the client chooses the most face-on candidate per name. The renderer can then place a callout and leader and resolve text collisions. Modern names are enabled through 20 Ma. Pangaea is enabled from 300 to 270 Ma. Other ages have no vetted continent names yet. These conservative display windows are editorial choices. The display setting should default to off.

## Rebuild and verify

Install Node 18 or newer, Python 3.9 or newer, GDAL Python bindings, NumPy and Pillow. On Debian the Python dependencies are available as `python3-gdal python3-numpy python3-pil`. From the repository root:

```sh
/usr/bin/python3 atlas/build.py --cache /tmp/tectonic-data --output public
node atlas/check.mjs public
```

The build pins and verifies the two upstream archive checksums. The source of plate geometry and rotations is the same offline v19o_r1c model as the coordinate reviewer. To change it, first rebuild that fixture using `prototypes/build-ending-atlas.py`. Narration and stories come from `prototypes/narrator.js` and `docs/science-stories.md`. Commit the regenerated public files with any source change. Use a new version directory for incompatible changes.

For Cloudflare Pages, select `nikokoren/tectonic`, production branch `main`, no framework, no build command and output directory `public`. The built files are checked in. Pages can deploy the directory on each push. See the [Cloudflare setup guide](https://developers.cloudflare.com/pages/get-started/git-integration/).

The runtime entry is `/atlas/v1/client.mjs` and the machine-readable catalogue is `/atlas/v1/manifest.json`. Include a credits link in the recipe listing. [Dataset credits](credits.txt)
