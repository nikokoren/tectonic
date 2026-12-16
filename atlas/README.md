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
| scenario-land | Draw projected modern land with a single land swatch and the scenario caption. |
| scenario-positions | Draw the graticule, scenario pin and optional trail. Indicate the future is a scenario. |

There are 109 five-million-year stops from 0 to 540 Ma. Eighty-one have a polygon map and 28 have an elevation estimate. The two archives describe the past and present. The v19o_r1c rotations reach up to 250 Ma into one possible future, depending on the region. All `mapUrl` values resolve relative to the release, and position-only layers return null. Render `caption.title` and `caption.body` at each stop.

Maps are 720 by 360 equirectangular PNGs, north up. The top-left corner is 180° W, 90° N. At the antimeridian wrap longitude. Pixel values are ocean (white), submerged continental margin (grey) and land (dark). The grey band extends to the modeled 1,400 m depth contour. Local environment and distance-to-shore captions require separate shore observations. The general coordinate path currently draws from dated science, position, movement and endpoint observations. The catalogue retains same-age story alternatives and their sources. The narrator uses the first at each age as in the reviewer.

Reference sites travel with the model. The build rejects anchors outside the interior of mapped land, and the client chooses the most face-on candidate per name. The renderer can then place a callout and leader and resolve text collisions. Names now span all 109 past and present maps. During breakup some labels identify constituent interiors. Display windows in `reference-points.mjs` use the [Scotese palaeogeographic atlas](https://doi.org/10.1146/annurev-earth-081320-064052) as a guide. They are editorial boundaries on a five-million-year grid. Future labels follow modern continental interiors and use the same land and visibility checks. Irregular endpoints without a mapped surface have no continent labels. The display setting defaults to off.

The shared TRMNL template loads `render-v2.js` as a regular blocking script. This bundles the model, captions, anchors and client logic into one cacheable request before the panel is rendered. The dated map is the only subsequent request. Its image load handler paints the coastline synchronously, and captions are available even if it fails. Run `python3 atlas/render-assets.py public/atlas/v1` after changing those inputs. Deploy the static assets before syncing Shared to TRMNL.

## Rebuild and verify

Install Node 18 or newer, Python 3.9 or newer, GDAL Python bindings, NumPy and Pillow. On Debian the Python dependencies are available as `python3-gdal python3-numpy python3-pil`. From the repository root:

```sh
/usr/bin/python3 atlas/build.py --cache /tmp/tectonic-data --output public
node atlas/check.mjs public
```

The build pins and verifies the two upstream archive checksums. The source of plate geometry and rotations is the same offline v19o_r1c model as the coordinate reviewer. To change it, first rebuild that fixture using `prototypes/build-ending-atlas.py`. Narration and stories come from `prototypes/narrator.js` and `docs/science-stories.md`. Commit the regenerated public files with any source change. Use a new version directory for incompatible changes.

For Cloudflare Pages, select `nikokoren/tectonic`, production branch `main`, no framework, no build command and output directory `public`. The built files are checked in. Pages can deploy the directory on each push. See the [Cloudflare setup guide](https://developers.cloudflare.com/pages/get-started/git-integration/).

The runtime entry is `/atlas/v1/client.mjs` and the machine-readable catalogue is `/atlas/v1/manifest.json`. Keep the map credits directly in the recipe About section, with links to the datasets and their license. [Dataset credits](credits.txt)


## Future land

The 50 future PNGs transport the land pixels in the age-zero atlas with the same regional rotations as the user pin. Each output pixel is inverse-sampled on the sphere using each applicable rotation. At collisions a pixel is land if any contributing region carries land there. Gaps, unmapped crust and regions without a rotation contribute no land. The outlines illustrate the existing plate scenario. They do not model changing sea level, uplift, erosion, shelf depths or newly formed terrain. Only projected land is keyed in the legend. To rebuild from checked-in inputs run `python3 atlas/future-maps.py public/atlas/v1` before the render-assets command above.

[Munich globe previews at 5, 100 and 250 million years ahead](../docs/munich-future.png)

## Globe renderer

Edit `atlas/draw.js` for changes to the canvas renderer. The Shared build also compacts `atlas/panel.js`, `atlas/display-caption.js` and `atlas/journey.js`. It keeps the story tables in Shared for the trial scripts. The build budget is 99,000 bytes including CRLF to leave room below the TRMNL limit. From the repository root, regenerate and check it with

```sh
npm exec --yes --package=terser@5.44.1 -- node atlas/embed-draw.mjs
node trials/continuous.mjs
node atlas/check.mjs public
```

For renderer-only changes, sync the entire regenerated `src/shared.liquid` to TRMNL Shared. The atlas assets stay unchanged. Enable **Name the landmasses** to see continent lettering. The renderer searches around verified anchors on the visible land mask, tries compact and stacked lettering, then tries a short callout. Names without a clear placement can be omitted. Check Munich at 220 Ma for Pangaea and at 120 Ma for multiple labels, including on the quadrant layout.
