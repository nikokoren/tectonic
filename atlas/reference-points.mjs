// Stable continental interiors. Names change at conservative five-Myr display boundaries.
// See Scotese (2021), https://doi.org/10.1146/annurev-earth-081320-064052.
import {readFileSync} from "node:fs";
import {decodeModel, makeRoute} from "./model.mjs";

const model = decodeModel(JSON.parse(readFileSync(process.argv[2])));
const africa = [[12,16],[-21,24],[5,25],[22,15],[-8,24]];
const america = [[47,-99],[54,-105],[37,-96],[57,-110],[52,-77]];
const brazil = [[-11,-53],[-21,-54],[-5,-63],[-13,-46]];
const baltica = [[62,26],[63,16],[58,39]];
const siberia = [[63,103],[61,117],[67,105]];
const australia = [[-25,134],[-26,122],[-19,132]];
const antarctica = [[-78,70],[-77,120],[-74,90]];
const india = [[20,78],[17,76],[22,80]];
const gondwana = [...africa,...brazil,...australia,...antarctica,...india];
const groups = [
  ['Africa',0,120,africa], ['South America',0,120,brazil],
  ['North America',0,150,america], ['Eurasia',0,60,[...baltica,...siberia]],
  ['Australia',0,80,australia], ['Antarctica',0,80,antarctica],
  ['India',60,120,india], ['Gondwana',155,195,[...africa,...brazil]],
  ['Laurasia',155,195,[...baltica,...siberia]],
  ['Pangaea',200,300,[...gondwana,...america,...baltica]],
  ['Gondwana',305,540,gondwana], ['Laurussia',305,410,[...america,...baltica]],
  ['Laurentia',415,540,america], ['Baltica',435,540,baltica],
  ['Siberia',305,540,siberia],
  // During breakup, identify recognizable constituent crust explicitly.
  ['African interior',125,150,africa], ['Brazilian interior',125,150,brazil],
  ['Australian interior',85,150,australia], ['East Antarctica',85,150,antarctica],
  ['Baltic Shield',65,150,baltica], ['Siberian Platform',65,150,siberia],
];
const future = process.argv[3] === 'future';
const dates = {};
for (const [name,young,old,sites] of groups) {
  if (future && young !== 0) continue;
  for (const [lat,lon] of sites) {
    for (const stop of makeRoute(model,lat,lon,future)?.steps || []) {
      if (!future && (stop.age < young || stop.age > old)) continue;
      (dates[stop.age] ??= []).push({name, lat:stop.lat, lon:stop.lon});
    }
  }
}
process.stdout.write(JSON.stringify(dates));
