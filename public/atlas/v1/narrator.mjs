/* Before Here. Deterministic editorial selector.
   selectJourney({home:[lat,lon],future,reason,steps}, storiesByAge) returns one caption per stop.
   steps (starting at present, ordered away from it): {age,lat,lon,map,modern}.
   age: nonnegative million years. map/modern: null or {env:'land'|'shelf'|'ocean',
   shore: kilometres to mapped shore, az: initial bearing in degrees}.
   reason: atlas | regional | model | only | scenario. Distances use a sphere.
   canReverse is true when the opposite direction has a supported nonzero stop.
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
    "title": "Your story ends here",
    "lines": [
      "The atlas can only place this spot on the modern map. {invitation}"
    ]
  },
  "onlyFuture": {
    "title": "Your story ends here",
    "lines": [
      "The projection gives this spot a position only on the modern map. {invitation}"
    ]
  },
  "endatlas": {
    "title": "Your story ends here",
    "lines": [
      "You’ve reached the oldest map in the atlas, {finalDate}. {invitation}"
    ]
  },
  "endlocal": {
    "title": "Your story ends here",
    "lines": [
      "This is as far back as we can trace the ground at this spot. {invitation}"
    ]
  },
  "endmodel": {
    "title": "Your story ends here",
    "lines": [
      "This is as far back as the plate maps can trace your location. {invitation}"
    ]
  },
  "endRegion": {
    "title": "Your story ends here",
    "lines": [
      "On older maps, we lose track of the piece of crust beneath your pin. {invitation}"
    ]
  },
  "endRotation": {
    "title": "Your story ends here",
    "lines": [
      "Beyond this point, there’s a gap in the record of how this plate moved. {invitation}"
    ]
  },
  "endfuture": {
    "title": "Your story ends here",
    "lines": [
      "You’ve reached the last map in this possible future, {finalDate}. {invitation}"
    ]
  },
  "endFutureRegion": {
    "title": "Your story ends here",
    "lines": [
      "The later maps in this possible future no longer show where your spot would be. {invitation}"
    ]
  },
  "endUnspecified": {
    "title": "Your story ends here",
    "lines": [
      "This is the last map available for your location on this journey. {invitation}"
    ]
  },
  "endSiletzia": {
    "title": "Your story ends here",
    "lines": [
      "This trail ends with the underwater eruptions that built much of the Oregon Coast Range. {invitation}"
    ]
  },
  "endSurtsey": {
    "title": "Your story ends here",
    "lines": [
      "This trail ends as Surtsey rises above the Atlantic for the first time. {invitation}"
    ]
  },
  "endRidge": {
    "title": "Your story ends here",
    "lines": [
      "This is where the ocean floor beneath your pin first formed, as two plates pulled apart. {invitation}"
    ]
  },
  "endIsland": {
    "title": "Your story ends here",
    "lines": [
      "This is where the island at your pin first rose above the sea. {invitation}"
    ]
  },
  "endAccretion": {
    "title": "Your story ends here",
    "lines": [
      "This trail begins when the ground beneath your pin joined the edge of the continent. {invitation}"
    ]
  },
  "endPreview": {
    "title": "Your story ends here",
    "lines": [
      "You’ve reached the oldest map in this preview, {finalDate}. {invitation}"
    ]
  },
  "startShort": {
    "title": "One jump from home",
    "lines": [
      "There is one jump on this trail. The next map takes us straight to the final stop."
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
  const localEndings = new Map([
    ['siletzia', 'endSiletzia'], ['surtsey', 'endSurtsey'], ['ridge', 'endRidge'],
    ['island', 'endIsland'], ['accretion', 'endAccretion']
  ]);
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
      return 'endfuture';
    }
    if (route.reason === 'atlas') return 'endatlas';
    if (route.reason === 'preview') return 'endPreview';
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
  function coordinate(value, positive, negative) {
    const degrees = Math.round(Math.abs(value) * 10) / 10;
    return degrees + '°' + (degrees ? (value > 0 ? positive : negative) : '');
  }

  function km(value) {
    const unit = value < 500 ? 10 : 100;
    return (Math.round(value / unit) * unit).toLocaleString('en-US');
  }

  function surface(map) {
    if (!map || !Number.isFinite(map.shore) || map.shore < 100) return null;
    if (map.env === 'land') return 'on land';
    if (['shelf','ocean'].includes(map.env)) return 'at sea';
    return null;
  }

  function selectJourney(route, storiesByAge = {}, cities = []) {
    const points = route.steps;
    if (!points.length) return [];
    const home = points[0], last = points.length - 1, future = route.future;
    const final = points[last], ending = finalPassage(route, final);
    const localEnd = route.ending && localEndings.get(route.ending.kind) === ending;
    const finalDate = (localEnd && route.ending.dateLabel) || ageLabel(final.age, future);
    const dir = future ? 'past' : 'future';
    const invitation = route.canReverse === true
      ? 'Open the recipe settings to travel into the ' + dir + ' or start again from a different location.'
      : 'Choose a different location in the recipe settings to start a new journey.';
    const events = new Map();
    function place(i, id, title, body) { events.set(i, {id, title, body}); }

    // One screen where the route comes closest to the equator. A sampled point
    // almost exactly on the line deserves the same treatment as a crossing.
    let nearest = 0;
    for (let i = 1; i < points.length; i++) {
      if (Math.abs(points[i].lat) < Math.abs(points[nearest].lat)) nearest = i;
    }
    if (nearest > 0 && nearest < last && Math.abs(home.lat) >= 15 && Math.abs(points[nearest].lat) <= 2) {
      const modern = coordinate(home.lat, 'N', 'S');
      place(nearest, 'equator', 'Near the equator', future
        ? 'In this projection, your location would lie within two degrees of the equator. Its latitude today is ' + modern + '.'
        : 'At this point the ground beneath your pin lay within two degrees of the equator. Its latitude today is ' + modern + '.');
    }

    const encounters = [];
    for (const city of cities) {
      const modern = distance(home, city);
      if (modern < 3000) continue;
      let best;
      for (let i = 1; i < last; i++) {
        const other = city.byAge.get(points[i].age);
        if (!other) continue;
        const then = distance(points[i], other);
        if (then <= 750 && then <= modern / 4 && (!best || then < best.then)) best = {i, then, modern, city};
      }
      if (best) encounters.push(best);
    }
    const scheduled = [];
    for (const {i, then, modern, city} of encounters.sort((a,b) => a.then/a.modern - b.then/b.modern)) {
      if (events.has(i) || scheduled.some(j => Math.abs(i-j) < 5)) continue;
      const separation = then < 10 ? 'less than 10' : 'about ' + km(then);
      const subject = 'The ground beneath your pin and the ground beneath modern ' + city.name;
      place(i, 'neighbour', 'Close to ' + city.name, subject +
        (future ? ' would be ' : ' were ') + separation + ' kilometres apart' +
        (future ? ' in this projection.' : '.') + ' Today they are about ' + km(modern) + ' kilometres apart.');
      scheduled.push(i);
    }

    // Compare endpoints once, without equating displacement with distance travelled.
    const fifty = points.findIndex(p => p.age === 50);
    if (future && fifty > 0 && fifty < last && !events.has(fifty)) {
      const displacement = distance(home, points[fifty]);
      if (displacement < 500) place(fifty, 'nearHome', 'Still close to home',
        'After 50 million years, this projection puts your pin ' +
        (displacement < 10 ? 'less than 10' : 'about ' + km(displacement)) + ' kilometres from its starting point.');
    }

    // First sampled stop beyond each major distance, spaced away from better events.
    // These are separations between coordinates, not lengths of the plate's path.
    for (const threshold of [1000, 3000, 6000, 10000]) {
      const i = points.findIndex(p => distance(home,p) >= threshold);
      if (i <= 0 || i >= last || [...events.keys()].some(j => Math.abs(i-j) < 5)) continue;
      if (!future && storiesByAge[points[i].age]) continue;
      const separation = km(distance(home,points[i]));
      place(i, 'separation', 'Far from home', future
        ? 'On this map your pin would be about ' + separation + ' kilometres from its present coordinates.'
        : 'On this map the ground beneath your pin lay about ' + separation + ' kilometres from its present coordinates.');
    }

    return points.map((p, i) => {
      let caption = events.get(i);
      if (i === last) {
        const body = bank[ending].lines[0].replace('{invitation}', invitation).replace('{finalDate}', finalDate);
        caption = {id:ending, title:bank[ending].title, body, endpoint:true, dateLabel:finalDate,
          ...(localEnd ? {sources:route.ending.sources} : {})};
      } else if (i === 0) {
        caption = {id:'start', title:'Your starting point', body:future
          ? 'Each day, follow this spot five million years farther into one possible future.'
          : 'Each day, follow this spot back through another five million years of Earth’s history.'};
      } else if (!caption && !future && storiesByAge[p.age]) {
        const story = storiesByAge[p.age];
        caption = {id:'science.' + p.age, title:story.title, body:story.body, sources:story.sources};
      } else if (!caption && !future) {
        const older = surface(p.map), younger = surface(points[i-1].map);
        if (older && younger && older !== younger) place(i, 'shoreChange', 'A different shoreline',
          'The map for ' + ageLabel(p.age,false) + ' places this spot ' + older + '. On the map for ' +
          (points[i-1].age ? ageLabel(points[i-1].age,false) : 'today') + ', it lies ' + younger + '.');
        caption = events.get(i);
      }
      if (!caption) caption = {id:'position', title:future ? 'Projected position' : 'Reconstructed position',
        body:coordinate(p.lat,'N','S') + ', ' + coordinate(p.lon,'E','W')};
      return {...caption, age:p.age, day:i+1, variant:caption.id, flags:[],
        ...(i === last-1 ? {nextFinal:finalDate} : {})};
    });
  }
  return {bank,selectJourney,ageLabel};
})();
if(typeof module!=='undefined' && module.exports)module.exports=BeforeHere;

export const {selectJourney, ageLabel} = BeforeHere;
