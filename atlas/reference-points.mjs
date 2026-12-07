// Interior sites on modern continental crust. Multiple candidates let the renderer
// choose a visible anchor. Deep-time names are deliberately limited to reviewed intervals.
import {readFileSync} from "node:fs";
import {decodeModel, makeRoute} from "./model.mjs";

const model = decodeModel(JSON.parse(readFileSync(process.argv[2])));
const groups = {
  Africa: [[12, 16], [-21, 24], [5, 25]],
  Eurasia: [[51, 70], [59, 90], [46, 90]],
  "North America": [[47, -99], [54, -105], [37, -96]],
  "South America": [[-11, -53], [-21, -54], [-5, -63]],
  Australia: [[-25, 134], [-26, 122]],
  Antarctica: [[-78, 70], [-77, 120]],
  Pangaea: [[12, 16], [47, -99], [-11, -53], [-21, 24]],
};
const dates = {};
for (const [name, sites] of Object.entries(groups)) {
  for (const [lat, lon] of sites) {
    for (const stop of makeRoute(model, lat, lon)?.steps || []) {
      const age = stop.age;
      if (name === "Pangaea" ? age < 270 || age > 300 : age > 20) continue;
      const anchors = (dates[age] ??= []);
      anchors.push({name, lat: stop.lat, lon: stop.lon});
    }
  }
}
process.stdout.write(JSON.stringify(dates));
