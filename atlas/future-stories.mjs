// Compile dated captions against the same rotations that draw the future maps.
import {readFileSync} from 'node:fs';
import {decodeModel,makeRoute} from './model.mjs';

const model = decodeModel(JSON.parse(readFileSync(process.argv[2])));
const cities = JSON.parse(readFileSync(new URL('../trials/neighbours/cities.json',import.meta.url)));
const tracks = new Map(cities.map(([name,lat,lon]) => [name,
  new Map((makeRoute(model,lat,lon,true)?.steps || []).map(p=>[p.age,p]))]));
const world = {};
const sources = [['PALEOMAP v19o_r1c plate scenario','https://doi.org/10.5281/zenodo.7994000']];
const point = (name,age) => tracks.get(name).get(age);
function apart(a,b,age) {
  const p=point(a,age), q=point(b,age), rad=Math.PI/180;
  const h=Math.sin((p.lat-q.lat)*rad/2)**2 + Math.cos(p.lat*rad)*Math.cos(q.lat*rad)*Math.sin((p.lon-q.lon)*rad/2)**2;
  return 12742*Math.asin(Math.min(1,Math.sqrt(h)));
}
function pair(age,a,b,title,write) {
  const separation = t => (100*Math.round(apart(a,b,t)/100)).toLocaleString('en-US');
  world[age]={title,body:write(separation),sources};
}
function latitude(age,city,title,write) {
  const at=t=>{
    const lat=point(city,t).lat;
    return Math.abs(lat)<0.05 ? 'the equator' : (Math.round(Math.abs(lat)*10)/10)+'° '+(lat<0?'south':'north');
  };
  world[age]={title,body:write(at),sources};
}
pair(10,'Perth','Beijing','Australia heads north',d=>'The ground beneath Perth would already be closer to Beijing. The gap on this map is about '+d(10)+' km, down from '+d(0)+' km today.');
latitude(20,'Quito','An equatorial city heads north',l=>'Quito sits almost on the equator today. In this scenario its patch of Ecuador would already be at '+l(20)+'.');
pair(30,'Rio de Janeiro','Accra','Across the South Atlantic',d=>'Stand at Rio de Janeiro today and Accra is about '+d(0)+' km away across the Atlantic. This map would put their two patches of ground '+d(30)+' km apart.');
latitude(40,'Chicago','Chicago north of the 49th parallel',l=>'Chicago lies at '+l(0)+' today. This projection puts the ground beneath the city at '+l(40)+', farther north than the modern US border along the 49th parallel.');
latitude(50,'Lima','Peru reaches the equator',l=>'The ground beneath Lima would have moved from '+l(0)+' to '+l(50)+'. The equator would run close to the site of Peru’s modern capital.');
pair(60,'Mumbai','Perth','Across the Indian Ocean',d=>'Today about '+d(0)+' km separate Mumbai and Perth. In this scenario the ground beneath the two cities would be about '+d(60)+' km apart.');
latitude(75,'Sydney','Sydney on the equator',l=>'Sydney and Cape Town share almost the same latitude today. On this map the ground beneath Sydney would sit at '+l(75)+', almost on the equator.');
latitude(85,'Mumbai','India changes latitude',l=>'At '+l(85)+', the ground beneath Mumbai would be much closer to the equator than it is today. Modern Mumbai lies at '+l(0)+'.');
pair(100,'Cape Town','Buenos Aires','A wider South Atlantic',d=>'The ground beneath Cape Town and Buenos Aires would be about '+d(100)+' km apart. Today the distance between them is about '+d(0)+' km.');
latitude(110,'Rio de Janeiro','Brazil turns south',l=>'Ten million years earlier in this scenario, the ground beneath Rio lay at '+l(100)+'. This map puts it back at '+l(110)+', heading away from the equator.');
pair(125,'Boston','Dakar','The Atlantic gap narrows again',d=>'On the 100-million-year map, the sites of Boston and Dakar were about '+d(100)+' km apart. In the next 25 million years that gap would shrink to about '+d(125)+' km.');
latitude(140,'Quito','Back across the equator',l=>'In this scenario the ground beneath Quito would reach '+l(100)+' before turning south. At this stop it would be at '+l(140)+'.');
latitude(150,'London','London moves north',l=>'London is at '+l(0)+' on a modern globe. In this scenario the ground beneath it would reach '+l(150)+', farther north than modern Edinburgh.');
pair(165,'Vancouver','Tokyo','A longer way across the Pacific',d=>'The shortest route between Vancouver and Tokyo today is about '+d(0)+' km. Between their projected sites on this globe it would be about '+d(165)+' km.');
latitude(175,'Tokyo','Tokyo changes hemispheres',l=>'Modern Tokyo lies at '+l(0)+'. This map puts its patch of Japan just across the equator at '+l(175)+'.');
pair(185,'Mexico City','Tokyo','Almost opposite sides of Earth',d=>'The sites of Mexico City and Tokyo would be about '+d(185)+' km apart. Halfway around the globe is roughly 20,000 km.');
latitude(195,'Kolkata','The equator reaches eastern India',l=>'The ground beneath Kolkata would lie at '+l(195)+', close to the equator. On a modern globe the city is at '+l(0)+'.');
latitude(205,'Beijing','An equatorial latitude for Beijing',l=>'On a globe of Earth today, Beijing is at '+l(0)+'. This scenario would bring the ground beneath it to '+l(205)+'.');
pair(215,'Boston','Dakar','West Africa closer to New England',d=>'The sites of Dakar and Boston would be about '+d(215)+' km apart. That is less than half their present separation of roughly '+d(0)+' km.');
latitude(225,'Dakar','Senegal far to the north',l=>'Dakar is at '+l(0)+' today. At '+l(225)+' in this scenario, its ground would lie farther north than Edinburgh does today.');
latitude(235,'Cape Town','The equator reaches the Cape',l=>'Cape Town stands at '+l(0)+' today. Its patch of southern Africa would lie at '+l(235)+' on this map.');
latitude(245,'Sydney','Almost back to Sydney’s latitude',l=>'The ground beneath Sydney was near the equator on the 75-million-year map. By this stop it would be at '+l(245)+', close to its modern latitude of '+l(0)+'.');

const usgs='https://pubs.usgs.gov/gip/dynamic/';
const evidence=[
 ['Listening to bedrock','A GPS receiver bolted to bedrock moves along with the plate. Years of readings reveal motion too slow to see in a single day.','https://www.usgs.gov/faqs/how-fast-do-tectonic-plates-move'],
 ['A compass baked into rock','As lava cools, magnetic minerals record the direction of Earth’s magnetic field. A piece of ocean floor can keep that reading long after the field reverses.',usgs+'stripes.html'],
 ['A trail of extinct volcanoes','The Hawaiian Islands are the visible end of a much longer chain. Older volcanoes trail away beneath the Pacific, recording the plate’s passage over a hotspot.',usgs+'Hawaiian.html'],
 ['A ship that drilled through the seabed','The Glomar Challenger drilled into the deep ocean floor. Samples from farther away from a spreading ridge turned out to be older, just as a growing ocean floor would require.',usgs+'developing.html'],
 ['Fossils on opposite shores','Mesosaurus fossils turn up in both southern Africa and South America. Put the continents back together and the two fossil regions meet.','https://www.usgs.gov/educational-resources/wegeners-puzzling-continental-drift-evidence'],
 ['Mountains under the Atlantic','Echo soundings revealed a mountain chain running down the Atlantic seafloor. Along its crest, the plates pull apart and new ocean crust forms.',usgs+'developing.html'],
 ['Earthquakes draw a cross section','Near some ocean trenches, earthquakes get deeper in one direction. Plot their depths and the line of quakes traces a slab of ocean floor sinking beneath another plate.',usgs+'developing.html'],
 ['Matching stripes across a ridge','Tow a magnetometer across a spreading ridge and it picks up bands of alternating magnetism. The same sequence appears on both sides, where new crust formed in pairs.',usgs+'stripes.html'],
 ['Reading the youngest islands','At one end of the Hawaiian chain, volcanoes are still building islands. Farther along it, the rocks are older. Their ages help geologists work out which way the Pacific Plate moved.',usgs+'Hawaiian.html'],
 ['The same fossil leaves on distant continents','Fossil leaves of Glossopteris turn up on continents as far apart as India and Antarctica. On a reconstruction of Gondwana, the scattered finds line up.','https://volcano.wr.usgs.gov/about/edu/dynamicplanet/wegener/puzzlelegend.pdf'],
 ['How fast did the seabed grow?','Find a magnetic stripe of known age and measure its distance from the ridge. Those two measurements give the average speed at which that side of the seabed moved away.',usgs+'stripes.html'],
 ['Why old ocean floor is rare','Ocean crust forms at spreading ridges. At trenches it can sink back into the mantle, taking part of the record of ancient plate motion with it.',usgs+'developing.html'],
 ['A bend beneath the Pacific','The Hawaiian chain of volcanoes makes a sharp bend beneath the ocean. The two arms preserve different directions of motion between the plate and the hotspot.',usgs+'Hawaiian.html'],
 ['A clue older than satellites','Long before GPS, geologists compared rocks on opposite sides of the Atlantic. Matching rocks and fossils gave them a way to test how the continents once fitted together.','https://www.usgs.gov/educational-resources/wegeners-puzzling-continental-drift-evidence']
].map(([title,body,url])=>({title,body,sources:[['USGS',url]]}));
process.stdout.write(JSON.stringify({world,evidence}));
