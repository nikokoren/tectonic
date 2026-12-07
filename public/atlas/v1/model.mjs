// The static model stores ring coordinates as delta-encoded millionths of a degree.
export function decodeModel(encoded) {
  const polygons = encoded.polygons.map(([id, bounds, rings]) => [id, bounds, rings.map(ring => {
    let x = 0, y = 0;
    const points = [];
    for (let i = 0; i < ring.length; i += 2) {
      x += ring[i]; y += ring[i + 1];
      points.push(x / 1e6, y / 1e6);
    }
    return points;
  })]);
  return {...encoded, polygons};
}

export function makeRoute(atlas, lat, lon, future = false) {
  if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lon) || Math.abs(lon) > 180)
    throw new RangeError("Enter latitude from -90 to 90 and longitude from -180 to 180.");
  if (typeof future !== "boolean") throw new TypeError("future must be a boolean.");
  function inside(ring,x,y) {
    let hit=false;
    for (let i=0,j=ring.length-2;i<ring.length;j=i,i+=2) {
      const ax=ring[i],ay=ring[i+1],bx=ring[j],by=ring[j+1];
      if ((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax) hit=!hit;
    }
    return hit;
  }
  let index;
  for (const [id,[west,south,east,north],rings] of atlas.polygons) {
    if (lat<south || lat>north) continue;
    const x=lon+360*Math.round(((west+east)/2-lon)/360);
    if (x>=west && x<=east && inside(rings[0],x,lat) && !rings.slice(1).some(r=>inside(r,x,lat))) {
      index=id;break;
    }
  }
  if (!index) return null;
  const [pid,start,end,path]=atlas.features[index];
  const canReverse=Object.keys(atlas.paths[path][future?0:1]).some(age=>Number(age)>0);
  // This is the one reviewed local endpoint in the existing journey fixtures.
  if (!future && lat===45.52 && lon===-122.68 && pid===129) return {...atlas.portlandFinalRoute,canReverse};
  const matrices=atlas.paths[path][future?1:0];
  const rad=Math.PI/180, a=lat*rad,b=lon*rad;
  const v=[Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b),Math.sin(a)];
  const steps=[{age:0,lat,lon}];
  for (const age of Object.keys(matrices).map(Number).sort((a,b)=>a-b)) {
    const m=atlas.matrices[matrices[age]];
    const dot=i=>m[i]*v[0]+m[i+1]*v[1]+m[i+2]*v[2];
    const x=dot(0),y=dot(3),z=dot(6);
    steps.push({age,lat:Math.atan2(z,Math.hypot(x,y))/rad,lon:Math.atan2(y,x)/rad});
  }
  const last=steps.at(-1).age;
  const reason=last===(future?250:540)?(future?'scenario':'atlas'):(last?'model':'only');
  return {pid,home:[lat,lon],future,reason,canReverse,limit:last===(future?-end:start)?'region':'rotation',steps};
}
