/* Before Here. Deterministic editorial selector.
   selectJourney({home:[lat,lon],future,reason,steps}, storiesByAge) returns one caption per stop.
   steps (starting at present, ordered away from it): {age,lat,lon,map,modern}.
   age: nonnegative million years. map/modern: null or {env:'land'|'shelf'|'ocean',
   shore: kilometres to mapped shore, az: initial bearing in degrees}.
   reason: atlas | regional | model | only | scenario. Distances use a sphere.
   A rewind can supply limit: 'region' | 'rotation' when the model identifies the cause.
   For a sourced regional ending, see docs/journey-endings.md for the ending metadata.
   Optional storiesByAge maps rewind ages to {title,body,sources}. Local endings take precedence.
   No network, runtime dependencies or persistent per-install state. */
const BeforeHere = (() => {
  const bank = {
  "start": {
    "title": "Where we begin",
    "lines": [
      "Here is home, at {lat}. Tomorrow we take the first step back.",
      "Here is the spot you chose. Tomorrow we’ll find it on an Earth {next} million years younger.",
      "For the moment, the dot sits exactly where you put it. On our next visit, the Earth will be {next} million years younger."
    ]
  },
  "startfuture": {
    "title": "From this point forward",
    "lines": [
      "We begin on familiar ground. Ahead lies one possible arrangement of the continents."
    ]
  },
  "only": {
    "title": "One dot on the map",
    "lines": [
      "Here is your pin on the modern globe. The older plate maps give us too little to say where this spot used to be."
    ]
  },
  "onlyFuture": {
    "title": "Home, for now",
    "lines": [
      "Here is your pin on the modern globe. The future maps give us no later position for this spot."
    ]
  },
  "endatlas": {
    "title": "The oldest map",
    "lines": [
      "Our oldest map places your spot {landing}. This is as far back as this atlas goes."
    ]
  },
  "endCambrian": {
    "title": "Home before the Cambrian",
    "lines": [
      "On our oldest map, {ground} lies {landing}. Animals are already leaving trails on the seabed. The Cambrian explosion is still about a million years away."
    ]
  },
  "endlocal": {
    "title": "Where the local trail ends",
    "lines": [
      "We can follow this region as far back as this map. Farther back, we would have to guess which piece of the ancient Earth to follow."
    ]
  },
  "endmodel": {
    "title": "The last place we can put a pin",
    "lines": [
      "On this map we can still place {region} {landing}. Earlier in its history, the plate maps give us too little to say where it was."
    ]
  },
  "endRegion": {
    "title": "Where we lose the trail",
    "lines": [
      "This is the oldest map on which we can identify this piece of the plate. On earlier maps we can no longer pick it out, so we leave the pin here."
    ]
  },
  "endRotation": {
    "title": "One last fix",
    "lines": [
      "We can still place your region {landing}. Farther back, the record of how its plate moved has a gap, and we lose our fix."
    ]
  },
  "endfuture": {
    "title": "The last globe in this future",
    "lines": [
      "On the last map of this possible future, {ground} lies {landing}. {latitudeChange}"
    ]
  },
  "endFutureRegion": {
    "title": "Where the projection ends",
    "lines": [
      "In this possible future, your spot has reached the last map that still follows its part of the plate. Beyond this point the projection gives us no position for the pin."
    ]
  },
  "endUnspecified": {
    "title": "The last map on this trail",
    "lines": [
      "The final map in this journey places your spot {landing}. This is where we leave the pin."
    ]
  },
  "endSiletzia": {
    "title": "Before the coast of Oregon",
    "lines": [
      "Off the west coast of North America, underwater volcanoes are building a vast pile of lava. In a few million years it will become part of the continent. Some of that volcanic rock will form the Coast Range west of modern Portland."
    ]
  },
  "endSurtsey": {
    "title": "The day the sea gained an island",
    "lines": [
      "Off the coast of Iceland, an eruption breaks the surface of the Atlantic. This is the first glimpse of Surtsey, an island people will watch take shape over the next four years."
    ]
  },
  "endRidge": {
    "title": "Where this ocean floor begins",
    "lines": [
      "Two plates are pulling apart along a ridge on the ocean floor. Magma rising between them cools into solid rock. This is the patch of seafloor that your pin will follow all the way to the modern world."
    ]
  },
  "endIsland": {
    "title": "When the island breaks the surface",
    "lines": [
      "An underwater volcano has grown tall enough to break the surface. For the first time, there is an island where there used to be open water."
    ]
  },
  "endAccretion": {
    "title": "A new piece of the continent",
    "lines": [
      "A block of crust carried here by a moving plate is joining the edge of a continent. We can follow it from this meeting place all the way to the modern map."
    ]
  },
  "endFuture250": {
    "title": "A quarter of a billion years from home",
    "lines": [
      "On the last map of this possible future, {ground} lies {landing}. Travel the same distance back in time from the modern world and you would go right past the first dinosaurs."
    ]
  },
  "startShort": {
    "title": "One jump from home",
    "lines": [
      "There is one jump on this trail. The next map takes us straight to the final stop."
    ]
  },
  "equator": {
    "title": "Across the equator",
    "lines": [
      "We have crossed the equator on our way back. This stop lies in the {hem} Hemisphere.",
      "Between these two maps we have changed hemispheres. The equator now lies to the {toEq}.",
      "Our last stop and this one lie on opposite sides of the equator. We are now {eqDist} kilometres into the {hem} Hemisphere.",
      "From this stop, the equator lies to the {toEq} of us. We have crossed into the {hem} Hemisphere."
    ]
  },
  "coastIn": {
    "title": "On dry land",
    "lines": [
      "We have come ashore on our journey back. At the previous stop, this patch lay beneath the sea.",
      "There is land beneath our feet here. Our last glimpse of the sea belongs to a later chapter.",
      "Rewind {gap} million years and the shore is behind us. Our last stop was at sea.",
      "These two maps place us on opposite sides of a shoreline. On the older one, we could stand on land.",
      "Between visits, our surroundings have changed. Our previous stop was at sea. This one is on dry land."
    ]
  },
  "coastOut": {
    "title": "Beneath the sea",
    "lines": [
      "At our last stop we stood on land. Rewind another {gap} million years and this spot lies beneath the sea.",
      "The land we saw on the previous map is still in the future. Here the sea covers our little patch of Earth.",
      "We have followed the same dot out to sea. On our last visit, the nearest water lay somewhere beyond it.",
      "On the younger of these two maps we could stand here. On the older one, we would need a boat.",
      "We last met this place on dry land. A step further back finds it offshore."
    ]
  },
  "edge": {
    "title": "At the water’s edge",
    "lines": [
      "Somewhere close to here ran a shoreline. A map of the whole Earth can only tell us so much about which side we would have stood on.",
      "Land and sea meet very near this point. A small shift in the drawn coastline would put us on the other side.",
      "The shore runs close to our position. The exact line of the shore is finer than this map can show.",
      "Even on a world map, the shore nearly touches our dot. We could follow the coast on this map. Finding the beach would take a finer one."
    ]
  },
  "reach": {
    "title": "A journey to the coast",
    "lines": [
      "Set out roughly {shoreDir} from here. The nearest coast lies some {shoreKm} kilometres away.",
      "Between this place and the nearest shore lie about {shoreKm} kilometres of land.",
      "The shortest route to salt water runs {shoreDir}, a journey of roughly {shoreKm} kilometres.",
      "If the coast were our destination, we would head {shoreDir}. It is some {shoreKm} kilometres away.",
      "This is the interior. Even the nearest stretch of coast is about {shoreKm} kilometres from here."
    ]
  },
  "offshore": {
    "title": "Looking for land",
    "lines": [
      "The nearest land lies roughly {shoreKm} kilometres away, to the {shoreDir}.",
      "For a traveller at sea here, the shortest way ashore would be {shoreDir}. Even that is about {shoreKm} kilometres.",
      "Look {shoreDir} across the water. Land lies in that direction, some {shoreKm} kilometres off.",
      "There is room here for a sea voyage of {shoreKm} kilometres just to reach the nearest coast.",
      "We are well away from shore. The shortest crossing back to land is roughly {shoreKm} kilometres."
    ]
  },
  "shoreShift": {
    "title": "The shifting shore",
    "lines": [
      "The nearest coast is roughly {shoreDiff} kilometres {shoreChange} than it was on the last map.",
      "Our last stop lay some {prevShore} kilometres from land’s edge. Here the distance is closer to {shoreKm}.",
      "Follow the shoreline across these two maps. The shortest distance to it has {shoreVerb} by about {shoreDiff} kilometres.",
      "On the previous map the coast lay about {prevShore} kilometres away. One step back puts it some {shoreKm} kilometres from here."
    ]
  },
  "modernSea": {
    "title": "Under today’s ocean",
    "lines": [
      "Find these coordinates on a modern globe and you’ll find water. Here, you could have stood on dry land.",
      "A ship could pass over these coordinates today. On this map its course would take it over land.",
      "Lay today’s coastline over this one. Our patch of dry land falls well out at sea on the modern map.",
      "At this latitude and longitude today, there is open water. The older map has us ashore.",
      "Look at the same spot on two globes. One gives us land underfoot. The globe on your desk gives us sea."
    ]
  },
  "modernLand": {
    "title": "On today’s land",
    "lines": [
      "A modern atlas puts these coordinates on land. At this stop they lie well out in the water.",
      "We’d need a boat here. Visit this latitude and longitude today and you could go on foot.",
      "Lay the modern coastline over this sea. Our dot falls inland on the younger map.",
      "Stand at these coordinates today and the nearest sea is some way off. On this map the water is right here."
    ]
  },
  "stretch": {
    "title": "A long spell",
    "lines": [
      "Across {span} million years of maps, every one of our last {n} stops has been {terrain}.",
      "Count back through the last {n} stops. The continents have changed shape, but each map has placed us {terrain}.",
      "We first picked up this run {span} million years closer to the present. The dot has been {terrain} on every map since.",
      "One map gives us a glimpse. Here we have {n} glimpses spanning {span} million years, each placing us {terrain}."
    ]
  },
  "eastwest": {
    "title": "Along a parallel",
    "lines": [
      "Some {dist} kilometres {dir} of home, and almost exactly at its latitude.",
      "Set the ancient globe beside a modern one. Home is roughly {dist} kilometres away, yet both dots sit near the same parallel.",
      "To get from the modern position to this one, we would travel almost due {dir}. The latitude has scarcely changed.",
      "The difference is easy to miss if you look only at latitude. They are some {dist} kilometres apart.",
      "Our dot lies about {dist} kilometres {dir} of home. For all that distance, we are almost exactly at our starting latitude."
    ]
  },
  "band": {
    "title": "A narrow band",
    "lines": [
      "Our last {bandN} stops all fit within a band of latitude about {bandKm} kilometres wide.",
      "Draw two parallels around our last {bandN} stops. About {bandKm} kilometres from north to south would hold them all.",
      "For {bandSpan} million years of this journey, our dots have kept to a narrow strip of the globe. The parallel at {bandLat} runs through the middle of it.",
      "Seen together, the last {bandN} dots have very little spread from north to south, only about {bandKm} kilometres."
    ]
  },
  "latitude": {
    "title": "North and south",
    "lines": [
      "Home lies at {homeLat}. On this older Earth, we find the same region at {lat}.",
      "In latitude alone, this place lies about {nsKm} kilometres {ns} of its modern position.",
      "Start at the latitude of home and head {ns}. It takes about {nsKm} kilometres just to reach the parallel that passes through here.",
      "Follow this parallel around the globe. At {lat}, it runs {degrees} degrees {ns} of the one through home today.",
      "If you drew home and this stop on a classroom globe, the older dot would sit {degrees} degrees farther {ns}."
    ]
  },
  "homedist": {
    "title": "Measured from home",
    "lines": [
      "On a modern globe, the shortest route from home to this point measures about {dist} kilometres.",
      "The shortest route from this dot back to home runs for some {dist} kilometres across the surface of the globe.",
      "Place a finger on home and another on this stop. The shortest line between them would run about {dist} kilometres.",
      "If home were marked on this map as well, it would lie about {dist} kilometres away, to the {back}.",
      "From here the shortest way to the coordinates you entered starts {back}. It is a journey of about {dist} kilometres."
    ]
  },
  "step": {
    "title": "Between two stops",
    "lines": [
      "The last two positions sit about {leg} kilometres apart. There are {gap} million years between them.",
      "Put the younger dot back on the map. We have stepped about {leg} kilometres {stepDir} from it.",
      "At the scale of a world map, two dots can look quite close. These two lie about {leg} kilometres apart.",
      "The dot from our last stop lies {returnDir} of here. The shortest line back to it runs about {leg} kilometres.",
      "Follow the line from the previous dot to this one. It covers roughly {leg} kilometres in {gap} million years of the rewind."
    ]
  },
  "turn": {
    "title": "A bend in the trail",
    "lines": [
      "Trace the last two legs. The first headed {oldDir}. The next took us {stepDir}.",
      "There’s a bend in our trail. On the way back in time, the last two steps have led in quite different directions.",
      "From the middle of these three dots, the line turns. On our rewind, the younger leg ran {oldDir} and the older one runs {stepDir}.",
      "Our last step took us {stepDir}. A look at the previous leg, heading {oldDir}, shows how the trail has turned."
    ]
  },
  "equatorDist": {
    "title": "The equator from here",
    "lines": [
      "The equator runs some {eqDist} kilometres to the {toEq}. We are at {lat}.",
      "Travel {toEq} from here and you would reach the equator after roughly {eqDist} kilometres.",
      "Our dot sits in the {hem} Hemisphere. Its shortest route to the other half of the globe measures about {eqDist} kilometres.",
      "Take the meridian through this spot. It meets the equator some {eqDist} kilometres away."
    ]
  },
  "tropics": {
    "title": "Into another latitude band",
    "lines": [
      "The equator is {eqDist} kilometres away. By the latitude lines on a modern globe, we are now {trop}.",
      "At the last stop we were on the other side of a tropic. The rewind has brought us {trop}, at {lat}.",
      "Mark the tropics on these two globes. Our dots fall on opposite sides of the line."
    ]
  },
  "pole": {
    "title": "Towards the pole",
    "lines": [
      "From here, the {pole} Pole lies nearer than the equator.",
      "At {lat}, the shorter journey is poleward. The {pole} Pole lies about {poleKm} kilometres away.",
      "Follow this meridian toward the {pole} Pole. It is a journey of some {poleKm} kilometres.",
      "At this latitude, the nearest pole is the {pole} Pole, about {poleKm} kilometres away."
    ]
  },
  "nearHome": {
    "title": "Close to home",
    "lines": [
      "After {age} million years of rewinding, this stop still lies within about {nearKm} kilometres of our starting coordinates.",
      "On a globe, a fingertip could cover both dots. We are still within about {nearKm} kilometres of home.",
      "Put the modern pin back for a moment. Our reconstructed stop sits close beside it on a world map."
    ]
  },
  "water": {
    "title": "The drowned margin",
    "lines": [
      "The water here covers the edge of a continent. The deep ocean basin lies beyond that submerged margin.",
      "The coastline tells only half the story. Under the water here, the continent continues.",
      "Look beneath the sea on this map. The dot sits over the submerged continental margin.",
      "The edge of dry land and the edge of a continent are two different lines. Here we lie between them."
    ]
  },
  "ocean": {
    "title": "In the ocean basin",
    "lines": [
      "Far from the nearest coast, our position falls in the ocean basin, beyond the submerged continental margin.",
      "Here the map takes us out over an ocean basin. The closest shore lies about {shoreKm} kilometres away.",
      "This is open ocean on the reconstruction. A course for the nearest land would begin {shoreDir}."
    ]
  },
  "latitudeOnly": {
    "title": "On the globe",
    "lines": [
      "To find this stop, start with the parallel at {lat}. That is where the reconstruction places us.",
      "At this stop our position is {lat}, {lon}. Those two lines meet at a single point on the globe.",
      "Look for the {hem} half of the globe. The parallel through our dot runs at {lat}.",
      "The lines through this point on the ancient globe read {lat} and {lon}."
    ]
  },
  "scenario": {
    "title": "One possible Earth",
    "lines": [
      "In this scenario the dot reaches {lat}. Its modern parallel is {homeLat}.",
      "This possible route places home near {lat}, {lon}.",
      "At this point in the scenario, home would be some {dist} kilometres from its present coordinates.",
      "On this imagined globe, the equator passes roughly {eqDist} kilometres from our dot."
    ]
  },
  "futureStep": {
    "title": "The next leg",
    "lines": [
      "In this scenario the next {gap} million years carry the dot about {leg} kilometres {stepDir}.",
      "The distance between these two projected stops is some {leg} kilometres.",
      "Following this possible route, we would find the previous dot about {leg} kilometres to the {returnDir}."
    ]
  },
  "futureHome": {
    "title": "Looking back towards home",
    "lines": [
      "In this possible future, the shortest line back to today’s coordinates begins {back}.",
      "Place both dots on the globe. The projected one lies roughly {dist} kilometres from home.",
      "Today’s position and this possible one are separated by about {nsKm} kilometres in latitude alone."
    ]
  },
  "futureCross": {
    "title": "A possible crossing",
    "lines": [
      "Between these two projected stops, the path crosses the equator into the {hem} Hemisphere.",
      "On this possible route the equator changes sides. It now lies to our {toEq}."
    ]
  },
  "trail": {
    "title": "Along the dotted line",
    "lines": [
      "Join the dots from home to here and their lengths add up to about {trailKm} kilometres. The direct route measures some {dist}.",
      "Our trail has taken the long way round. Its sampled legs add up to about {trailKm} kilometres, against {dist} in a straight line around the globe.",
      "The dotted trail bends across the map. Add its legs together and the result is roughly {trailKm} kilometres."
    ]
  },
  "interval": {
    "title": "One leg of the journey",
    "lines": [
      "The last two dots lie about {leg} kilometres apart. Averaged over the interval, that is roughly {rate} centimetres a year.",
      "Only {rate} centimetres a year, on average. Given {gap} million years, that adds up to a visible step on the globe.",
      "The gap between these dots spans {gap} million years. The distance between them works out to about {rate} centimetres of movement per year."
    ]
  },
  "futureParallel": {
    "title": "Along a parallel",
    "lines": [
      "The two dots would sit close to the same parallel. About {dist} kilometres would separate them, almost due {dir}.",
      "In this projection, a traveller could go roughly {dist} kilometres {dir} from today’s position and arrive near the same latitude."
    ]
  },
  "futureLatitude": {
    "title": "A change of latitude",
    "lines": [
      "Home lies at {homeLat}. On this possible Earth, the parallel through it reads {lat}.",
      "In latitude alone, the projected dot would lie about {nsKm} kilometres {ns} of its starting point.",
      "The line at {homeLat} passes through home today. Here the dot would be {degrees} degrees farther {ns}."
    ]
  },
  "futureEquator": {
    "title": "Finding the equator",
    "lines": [
      "Travel {toEq} from the projected dot and the equator would be some {eqDist} kilometres away.",
      "In this possible future we would need to go about {eqDist} kilometres to reach the equator.",
      "At {lat}, this projected stop would fall in the {hem} Hemisphere."
    ]
  },
  "futurePace": {
    "title": "A continent’s pace",
    "lines": [
      "Covering the distance between these projected dots in {gap} million years would take about {rate} centimetres a year on average.",
      "These two positions may look close together. The implied movement over this interval averages about {rate} centimetres a year."
    ]
  },
  "futureModern": {
    "title": "On today’s globe",
    "lines": [
      "On a modern map these coordinates fall {modernTerrain}. The projected dot tells us where to look on the globe of the future.",
      "Place this possible position on a map of today’s Earth. You would find yourself {modernTerrain}.",
      "Today there is {modernSurface} at this latitude and longitude. In the projection, this is where home would lie."
    ]
  },
  "futureTrail": {
    "title": "The longer way round",
    "lines": [
      "By this point the projected trail would measure some {trailKm} kilometres along its sampled legs.",
      "Join the dots of this possible route. It would take about {trailKm} kilometres to follow them, against {dist} kilometres straight back to the start."
    ]
  },
  "futureTropic": {
    "title": "At a tropic",
    "lines": [
      "The projected route passes across a tropic. By the latitude lines used today, this stop would fall {trop}.",
      "These two possible positions straddle a tropic. The later stop would sit at {lat}."
    ]
  },
  "futureTurn": {
    "title": "A possible turn",
    "lines": [
      "The preceding leg of this projection headed {oldDir}. The next points {stepDir}.",
      "Join these three projected stops and a bend appears. At the middle dot the route would swing towards the {stepDir}."
    ]
  },
  "futureBand": {
    "title": "A narrow band",
    "lines": [
      "All of the last {bandN} projected stops would fit between two parallels about {bandKm} kilometres apart.",
      "Over this stretch of the projection, the dot would keep close to the parallel at {bandLat}."
    ]
  },
  "shoreSide": {
    "title": "Just offshore",
    "lines": [
      "Follow the shoreline and you’ll find our dot just on its seaward side. The two are very close at this scale.",
      "A little water lies between us and the coast on this map. The precise line of that ancient shore is harder to place.",
      "On this reconstruction our dot falls just offshore. Land is near enough that a finer coastline could change the picture."
    ]
  },
  "parallelHome": {
    "title": "Home’s parallel",
    "lines": [
      "The parallel through home runs just to our {toHomeLat}. From here, it lies only about {homeLatKm} kilometres away.",
      "The shortest route to home’s parallel is a short one, some {homeLatKm} kilometres {toHomeLat}. Reaching home itself would be a much longer journey."
    ]
  },
  "futureArc": {
    "title": "A share of the globe",
    "lines": [
      "A great circle right around Earth measures 360 degrees. The projected position is about {arc} degrees from home along that circle.",
      "Put the modern and projected positions on the same globe. The angle between them, measured at Earth’s centre, is about {arc} degrees."
    ]
  },
  "equinoxSun": {
    "title": "The midday sun",
    "lines": [
      "Look {toEq} at noon on an equinox. From this latitude the sun would stand about {sun} degrees above a level horizon.",
      "At noon on an equinox, the sun here would climb about {sun} degrees above the horizon. That height follows from latitude alone."
    ]
  },
  "shadow": {
    "title": "A shadow at noon",
    "lines": [
      "Stand a metre-long stick upright here at noon on an equinox. Its shadow on level ground would be about {shadow} centimetres long.",
      "On an equinox at noon, a metre-high post would cast a shadow about {shadow} centimetres long. The shadow would point {awayEq}.",
      "A shadow gives this place away. At noon on an equinox a vertical metre of wood would cast about {shadow} centimetres of shade across level ground."
    ]
  },
  "stars": {
    "title": "The turning sky",
    "lines": [
      "Look {skyDir} on a clear night. The stars would appear to wheel around a point about {angle} degrees above the horizon.",
      "Earth’s spin gives the night sky a pivot. From here it would sit about {angle} degrees above the {skyAdj} horizon."
    ]
  },
  "futureSun": {
    "title": "Under a possible sky",
    "lines": [
      "At this projected latitude, the equinox sun at noon would stand about {sun} degrees above the horizon.",
      "On an equinox at noon, an observer at the projected position would find the sun to the {toEq}, about {sun} degrees up."
    ]
  }
};
  const rad = Math.PI / 180;
  const earth = 6371;
  function distance(a,b) {
    const dLat=(b.lat-a.lat)*rad, dLon=(b.lon-a.lon)*rad;
    const h=Math.sin(dLat/2)**2 + Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLon/2)**2;
    return earth*2*Math.asin(Math.sqrt(Math.min(1,h)));
  }
  function bearing(a,b) {
    const p=a.lat*rad,q=b.lat*rad,l=(b.lon-a.lon)*rad;
    return (Math.atan2(Math.sin(l)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(l))/rad+360)%360;
  }
  const compass = a => ['north','northeast','east','southeast','south','southwest','west','northwest'][Math.round(a/45)%8];
  const nice = (v,unit=v>=1000?100:v>=100?50:10) => (Math.round(v/unit)*unit).toLocaleString('en-US');
  const coord = (v,a,b) => Math.round(Math.abs(v))+'°'+(Math.round(Math.abs(v))===0?'':v>0?' '+a:' '+b);
  const initials = s => s.toLowerCase().match(/[\p{L}]+/gu).slice(0,3).join(' ');
  const shape = s => s.toLowerCase().replace(/[\d,.]+/g,'#').replace(/\s+/g,' ').trim();
  const hash = s => Array.from(s).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
  const localEndings = new Map([
    ['siletzia', 'endSiletzia'], ['surtsey', 'endSurtsey'], ['ridge', 'endRidge'],
    ['island', 'endIsland'], ['accretion', 'endAccretion']
  ]);
  const cambrianSources = [['Natural History Museum', 'https://www.nhm.ac.uk/discover/news/2025/july/complex-animals-living-before-cambrian-explosion.html']];
  function ageLabel(age, future) {
    if (!age) return 'Today';
    const short = age < 1;
    const value = short ? Math.round(age * 1e6) : age;
    const units = short ? (value === 1 ? 'year' : 'years') : 'million years';
    return value.toLocaleString('en-US') + ' ' + units + (future ? ' ahead' : ' ago');
  }
  function finalPassage(route, stop) {
    if (route.steps.length === 1) return route.future ? 'onlyFuture' : 'only';
    if (route.future) {
      if (route.reason !== 'scenario') return ['regional','model'].includes(route.reason) ? 'endFutureRegion' : 'endUnspecified';
      return stop.age === 250 ? 'endFuture250' : 'endfuture';
    }
    if (route.reason === 'atlas') return stop.age === 540 ? 'endCambrian' : 'endatlas';
    if (route.reason === 'regional') {
      const e = route.ending;
      if (e?.age === stop.age && e.sources?.length && localEndings.has(e.kind)
          && (e.kind !== 'siletzia' || stop.age === 54)
          && (e.kind !== 'surtsey' || (stop.age < 0.001 && e.dateLabel === 'November 1963'))) {
        return localEndings.get(e.kind);
      }
      return 'endlocal';
    }
    if (route.reason === 'model') {
      if (route.limit === 'region') return 'endRegion';
      if (route.limit === 'rotation') return 'endRotation';
      return 'endmodel';
    }
    return 'endUnspecified';
  }
  function selectJourney(route, storiesByAge = {}) {
    const result=[], used=new Map(), families=new Map(), openers=new Map(), wordings=new Map();
    const spoken=new Set();
    const points=route.steps, home={lat:route.home[0],lon:route.home[1]};
    if (!points.length) return result;
    const final = points.at(-1), ending = finalPassage(route, final);
    const localEvent = route.reason === 'regional' && route.ending && localEndings.get(route.ending.kind) === ending;
    const finalDate = (localEvent && route.ending.dateLabel) || ageLabel(final.age, route.future);
    let trail=0;
    for(const [i,p] of points.entries()) {
      const prev=points[Math.max(0,i-1)], prev2=points[Math.max(0,i-2)], m=p.map, old=prev.map;
      const d=distance(home,p), leg=distance(prev,p), course=bearing(prev,p), gap=p.age-prev.age;
      trail+=leg;
      const window=points.slice(Math.max(0,i-4),i+1), lats=window.map(s=>s.lat);
      const width=(Math.max(...lats)-Math.min(...lats))*111.2, ns=Math.abs(p.lat-home.lat)*111.2;
      const stable=s=>s.map && s.map.shore>=100 ? (s.map.env==='land'?'on land':'at sea') : null;
      const terrain=stable(p);let first=i;
      while(terrain && first>0 && stable(points[first-1])===terrain)first--;
      const equator=i>0 && Math.sign(p.lat)!==Math.sign(prev.lat) && Math.min(Math.abs(p.lat),Math.abs(prev.lat))>=0.25;
      const pace=gap?leg/(gap*10):0;
      const inTrop=x=>Math.abs(x)<23.44;
      const latitude = Math.round(Math.abs(p.lat));
      const landing = latitude === 0 ? 'within a degree of the equator'
        : 'about ' + latitude + '° ' + (p.lat > 0 ? 'north' : 'south') + ' of the equator';
      const latitudeShift = Math.round(Math.abs(Math.abs(home.lat) - Math.abs(p.lat)));
      let latitudeChange = 'It would lie at much the same distance from the equator as it does on the modern map.';
      if (latitudeShift >= 2) {
        const direction = Math.abs(p.lat) < Math.abs(home.lat) ? 'closer to' : 'farther from';
        latitudeChange = 'That would put it about ' + latitudeShift + ' degrees ' + direction + ' the equator than it is on the modern map.';
      }
      const ground = route.place ? 'the ground beneath modern ' + route.place : 'your spot';
      const region = route.place ? 'the region around modern ' + route.place : 'this region';
      const values={ground,region,landing,latitudeChange,
        age:p.age,next:points[1]?.age,gap,lat:coord(p.lat,'N','S'),lon:coord(p.lon,'E','W'),homeLat:coord(home.lat,'N','S'),
        hem:p.lat>=0?'Northern':'Southern',toEq:p.lat>=0?'south':'north',pole:p.lat>=0?'North':'South',poleKm:nice((90-Math.abs(p.lat))*111.2),
        eqDist:nice(Math.abs(p.lat)*111.2),trop:inTrop(p.lat)?'inside the tropics':'outside the tropics',
        dist:nice(d),ns:p.lat>=home.lat?'north':'south',degrees:Math.round(ns/111.2),nsKm:nice(ns),nearKm:Math.max(50,Math.ceil(d/50)*50),
        sun:Math.round(90-Math.abs(p.lat)),shadow:nice(100*Math.tan(Math.abs(p.lat)*rad),5),awayEq:p.lat>=0?'north':'south',skyDir:p.lat>=0?'north':'south',skyAdj:p.lat>=0?'northern':'southern',angle:Math.round(Math.abs(p.lat)),arc:Math.round(d/111.2),toHomeLat:p.lat>home.lat?'south':'north',homeLatKm:nice(ns,10),dir:compass(bearing(home,p)),back:compass(bearing(p,home)),leg:nice(leg),stepDir:compass(course),returnDir:compass(bearing(p,prev)),
        oldDir:compass(bearing(prev2,prev)),rate:pace.toFixed(1),trailKm:nice(trail),
        shoreDir:m?compass(m.az):'',shoreKm:m?nice(m.shore):'',prevShore:old?nice(old.shore):'',
        shoreDiff:m&&old?nice(Math.abs(m.shore-old.shore)):'',shoreChange:m&&old&&m.shore>old.shore?'farther away':'closer',
        shoreVerb:m&&old&&m.shore>old.shore?'grown':'shrunk',span:p.age-points[first].age,n:i-first+1,terrain,
        modernTerrain:p.modern?.env==='land'?'on land':'at sea',modernSurface:p.modern?.env==='land'?'dry land':'open water',bandN:window.length,bandSpan:p.age-window[0].age,bandKm:Math.max(25,Math.ceil(width/25)*25),
        bandLat:coord((Math.max(...lats)+Math.min(...lats))/2,'N','S')
      };
      const candidates=[];
      function add(id,priority,eligible=true){if(eligible)candidates.push({id,priority});}
      if(i===points.length-1) add(ending,100);
      else if(i===0 && points.length===2) add('startShort',100);
      else if(i===0) add(route.future?'startfuture':'start',100);
      else if(route.future){
        add('futureSun',54,Math.abs(p.lat)>5&&Math.abs(p.lat)<85);add('futureArc',49,d>1300);add('futureModern',59,p.modern&&p.modern.shore>120);
        add('futurePace',51,pace>=.15&&pace<25);add('futureLatitude',58,ns>450);
        add('futureTropic',80,inTrop(p.lat)!==inTrop(prev.lat)&&Math.min(Math.abs(Math.abs(p.lat)-23.44),Math.abs(Math.abs(prev.lat)-23.44))>.4);
        add('futureEquator',48,Math.abs(p.lat)>1);add('futureTrail',57,i>=5&&trail>d*1.25&&trail-d>400);
        add('futureBand',60,window.length>=4&&width<170&&distance(window[0],p)>210);
        add('futureParallel',61,ns<200&&d>300&&ns<d*.23&&['east','west'].includes(values.dir));
        add('futureTurn',68,i>=2&&leg>125&&distance(prev2,prev)>125&&Math.cos((course-bearing(prev2,prev))*rad)<.45);
        add('futureCross',90,equator);add('futureStep',45,leg>=30);add('futureHome',44,d>150 && ns>=50);add('scenario',40);
      }else{
        const shoreSwitch=terrain&&stable(prev)&&terrain!==stable(prev);
        add('equator',91,equator);
        add('coastIn',85,shoreSwitch&&terrain==='on land');add('coastOut',85,shoreSwitch&&terrain==='at sea');
        add('tropics',78,inTrop(p.lat)!==inTrop(prev.lat) && Math.min(Math.abs(Math.abs(p.lat)-23.44),Math.abs(Math.abs(prev.lat)-23.44))>.4);
        add('modernSea',65,terrain==='on land'&&p.modern&&p.modern.env!=='land'&&p.modern.shore>100);
        add('modernLand',65,terrain==='at sea'&&p.modern&&p.modern.env==='land'&&p.modern.shore>100);
        add('shoreShift',64,m&&old&&terrain&&stable(prev)===terrain&&Math.abs(m.shore-old.shore)>Math.max(125,m.shore*.3));
        add('stretch',70,terrain&&i-first>=4&&[5,8,12,16,24,32,48,64,96].includes(i-first+1));
        add('turn',63,i>=2&&leg>125&&distance(prev2,prev)>125&&Math.cos((course-bearing(prev2,prev))*rad)<.45);
        add('trail',60,i>=5&&trail>d*1.35&&trail-d>400);
        add('parallelHome',53,ns>=30&&ns<=180&&d>=600&&ns<d*.2);add('eastwest',63,ns<200 && d>300 && ns<d*.23 && ['east','west'].includes(values.dir));
        add('band',62,window.length>=4&&width<170&&distance(window[0],p)>210);
        add('latitude',56,ns>600);add('pole',62,Math.abs(p.lat)>55&&Math.abs(p.lat)<89);
        add('water',58,m?.env==='shelf'&&terrain);add('ocean',58,m?.env==='ocean'&&terrain);
        add('shoreSide',82,m&&m.shore<90&&m.env!=='land'&&old?.env==='land');add('edge',60,m&&m.shore<75);add('reach',52,m?.env==='land'&&m.shore>=100);add('offshore',52,m&&m.env!=='land'&&m.shore>=100);
        add('shadow',66,i>=6&&terrain==='on land'&&Math.abs(p.lat)>12&&Math.abs(p.lat)<68);add('equinoxSun',55,i>=4&&Math.abs(p.lat)>5&&Math.abs(p.lat)<82);add('stars',55,i>=8&&Math.abs(p.lat)>8&&Math.abs(p.lat)<85);add('nearHome',62,d<140);add('step',46,leg>=40&&leg<5000);
        add('interval',50,pace>=.15&&pace<25);add('homedist',52,d>160);
        add('equatorDist',49,Math.abs(p.lat)>1);add('latitudeOnly',23);
      }
      const seed=route.home.join(',')+'|'+i;
      let best;
      for(const {id,priority} of candidates){
        const family=bank[id], since=i-(families.get(id)??-1000);
        for(const [variant,template] of family.lines.entries()){
          const body=template.replace(/\{(\w+)\}/g,(_,key)=>String(values[key]));
          const key=id+'.'+(variant+1), op=initials(body), skeleton=shape(body);
          const lastUsed=used.get(key), lastOpening=openers.get(op), lastShape=wordings.get(skeleton);
          let score=priority + (hash(seed+'|'+key)%1000)/1000;
          score-= Math.max(0,7-since)*14;
          const sky=['shadow','stars','equinoxSun','futureSun'], measures=['homedist','step','interval','trail','futureHome','futureStep','futurePace','futureArc','futureTrail'];
          const recent=result.slice(-3);
          if(sky.includes(id)&&recent.some(r=>sky.includes(r.id)))score-=50;
          if(measures.includes(id)&&recent.slice(-2).every(r=>measures.includes(r.id))&&recent.length>=2)score-=50;
          if(spoken.has(body))score-=160;
          if(lastUsed!==undefined)score-=22+Math.max(0,26-(i-lastUsed))*2;
          if(lastOpening!==undefined)score-=Math.max(0,12-(i-lastOpening))*4;
          if(lastShape!==undefined)score-=Math.max(0,28-(i-lastShape))*3;
          if(!best||score>best.score)best={score,id,key,op,skeleton,body,title:family.title};
        }
      }
      const last = i === points.length - 1;
      const story = !route.future && i > 0 && !last
        ? storiesByAge[p.age] : undefined;
      if (story) {
        const key = 'science.' + p.age;
        best = {id:key, key, title:story.title, body:story.body,
          op:initials(story.body), skeleton:shape(story.body)};
      }
      const flags=[];
      if(i-(families.get(best.id)??-1000)<=3)flags.push('Observation repeated within 3 stops');
      if(i-(openers.get(best.op)??-1000)<=7)flags.push('Opening repeated within 7 stops');
      if(i-(wordings.get(best.skeleton)??-1000)<=21)flags.push('Wording repeated within 21 stops');
      if(i>=2 && result.slice(-2).every(r=>shape(r.body)===best.skeleton))flags.push('Three stops with only numbers or punctuation changing');
      if(spoken.has(best.body))flags.push('Exact caption repeated on this journey');
      spoken.add(best.body);
      families.set(best.id,i);used.set(best.key,i);openers.set(best.op,i);wordings.set(best.skeleton,i);
      result.push({day:i+1,age:p.age,id:best.id,variant:best.key,title:best.title,body:best.body,flags,
        ...(story ? {sources:story.sources} : {}),
        ...(last ? {endpoint:true,dateLabel:finalDate} : {}),
        ...(last && localEvent ? {sources:route.ending.sources} : {}),
        ...(last && ending === 'endCambrian' ? {sources:storiesByAge[540]?.sources || cambrianSources} : {}),
        ...(last && ending === 'endFuture250' ? {sources:[['US Geological Survey · Earliest dinosaurs','https://pubs.usgs.gov/gip/dinosaurs/when.html']]} : {}),
        ...(i === points.length - 2 ? {nextFinal:finalDate} : {})});
    }
    return result;
  }
  return {bank,selectJourney,ageLabel};
})();
if(typeof module!=='undefined' && module.exports)module.exports=BeforeHere;
