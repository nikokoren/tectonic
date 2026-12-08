// Exercise the published assets via HTTP, including the shipped ES module and map URLs.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve, sep} from "node:path";
import {pathToFileURL} from "node:url";

const dir = resolve(process.argv[2] || "public");
const {loadAtlas, visibleLabels} = await import(pathToFileURL(resolve(dir, "atlas/v1/client.mjs")));
const server = createServer(async (req, res) => {
  const path = resolve(dir, "." + new URL(req.url, "http://localhost").pathname);
  if (!path.startsWith(dir + sep)) return res.writeHead(404).end();
  try { res.end(await readFile(path)); } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
try {
  const base = new URL("http://127.0.0.1:" + server.address().port + "/atlas/v1/");
  const atlas = await loadAtlas(base);
  const layers = Object.values(atlas.manifest.maps);
  assert.equal(layers.length, 109);
  assert.equal(layers.filter(x => x.kind === "elevation-estimate").length, 28);
  assert.equal(atlas.stories.length, 77);
  assert.equal(new Set(atlas.stories.map(s => s.age)).size, 65);
  const futureLayers=Object.values(atlas.manifest.futureMaps);
  assert.equal(futureLayers.length,50);
  for (const layer of [...layers,...futureLayers]) {
    const bytes = Buffer.from(await (await fetch(new URL(layer.file, base))).arrayBuffer());
    assert.equal(bytes.readUInt32BE(), 0x89504e47);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [720, 360]);
  }
  for (const [site, lat, lon, oldest] of [
    ["Reston", 38.9586, -77.357, 540], ["Munich", 48.1374, 11.5755, 540],
    ["Portland", 45.52, -122.68, 54], ["Honolulu", 21.3069, -157.8583, 0],
    ["Reykjavík", 64.1466, -21.9426, 15], ["Sydney", -33.8688, 151.2093, 540],
  ]) {
    for (const future of [false, true]) {
      const route = atlas.journey(lat, lon, future);
      assert.equal(route.steps.at(-1).age, future ? (oldest ? 250 : 0) : oldest, site);
      assert.equal(route.steps[0].geography.kind, "coastline");
      assert.ok(route.steps.at(-1).caption.endpoint);
      for (const p of route.steps) {
        assert.ok(Number.isFinite(p.lat) && Number.isFinite(p.lon) && p.caption.body);
        if (future && p.age) {
          assert.equal(p.geography.kind, "scenario-land");
          assert.ok(p.mapUrl.endsWith("/future/"+p.age+".png"));
        }
      }
      if (!future && site === "Portland") assert.equal(route.steps.at(-1).geography.kind, "position-only");
      console.log(site, future ? "future" : "past", route.steps.at(-1).age, "Ma");
    }
  }
  assert.throws(() => atlas.journey(null, 0), RangeError);
  assert.throws(() => atlas.journey(0, 181), RangeError);
  const east = atlas.journey(30, 180), west = atlas.journey(30, -180);
  assert.equal(east?.pid, west?.pid);
  const pangaea = atlas.manifest.maps[300];
  const anchor = pangaea.anchors[0];
  assert.ok(visibleLabels(pangaea, anchor.lat, anchor.lon).some(p => p.name === "Pangaea"));
  assert.equal(visibleLabels({anchors: [anchor]}, -anchor.lat, anchor.lon + 180).length, 0);
  for (const layer of layers) assert.ok(layer.anchors.length, 'Missing anchors at '+layer.age);
  for (const [age,name] of [[55,'Africa'],[250,'Pangaea'],[400,'Gondwana'],[500,'Laurentia']])
    assert.ok(atlas.manifest.maps[age].anchors.some(a=>a.name===name));
} finally {
  server.closeAllConnections();
  server.close();
}
