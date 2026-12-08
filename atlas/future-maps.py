"""Move modern land with the forward rotations used for arbitrary user pins."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

out = Path(sys.argv[1])
model = json.loads((out / 'model.json').read_text())
manifest_path = out / 'manifest.json'
manifest = json.loads(manifest_path.read_text())
modern = np.asarray(Image.open(out / manifest['maps']['0']['file']))
h, w = modern.shape
lon, lat = np.meshgrid((np.arange(w)+.5)*360/w-180, 90-(np.arange(h)+.5)*180/h)
# Match makeRoute's first containing polygon, antimeridian unwrap and holes.
owner = np.full((h,w), -1, dtype=int)
for feature, (west,south,east,north), rings in model['polygons']:
    x = lon + 360*np.floor(((west+east)/2-lon)/360+.5)
    yy,xx = np.where((owner<0) & (modern==2) & (lat>=south) & (lat<=north) & (x>=west) & (x<=east))
    if not len(xx):
        continue
    px,py = x[yy,xx],lat[yy,xx]
    for i,ring in enumerate(rings):
        points = np.cumsum(np.reshape(ring,(-1,2)),axis=0)/1e6
        inside = np.zeros(len(xx),dtype=bool)
        for (ax,ay),(bx,by) in zip(points,np.roll(points,1,axis=0)):
            if ay!=by:
                inside ^= ((ay>py)!=(by>py)) & (px<(bx-ax)*(py-ay)/(by-ay)+ax)
        if i==0:
            matched=inside
        else:
            matched &= ~inside
    owner[yy[matched],xx[matched]]=model['features'][feature][3]

lon,lat = np.radians(lon),np.radians(lat)
sphere = np.stack((np.cos(lat)*np.cos(lon),np.cos(lat)*np.sin(lon),np.sin(lat)),axis=-1)
layers = {}
(out/'future').mkdir(exist_ok=True)
for age in range(5,251,5):
    rotations = np.array([path[1].get(str(age),-1) for path in model['paths']]+[-1])
    cell_rotation = rotations[owner]
    land = np.zeros((h,w),dtype=bool)
    for index in np.unique(cell_rotation):
        if index<0:
            continue
        # Inverse sampling avoids holes at the poles and stripes at the dateline.
        matrix = np.reshape(model['matrices'][index],(3,3))
        v = np.einsum('ijk,kl->ijl',sphere,matrix)
        col = np.floor((np.degrees(np.arctan2(v[:,:,1],v[:,:,0]))+180)*w/360).astype(int)%w
        row = np.clip(np.floor((90-np.degrees(np.arcsin(np.clip(v[:,:,2],-1,1))))*h/180).astype(int),0,h-1)
        land |= cell_rotation[row,col]==index
    if not land.any(): raise ValueError(f'No projected land at {age} Ma')
    filename=f'future/{age}.png'
    image=Image.fromarray((land*2).astype('uint8'),'P')
    image.putpalette([255,255,255,183,183,183,32,32,32])
    image.save(out/filename,bits=2,optimize=True)
    layers[str(age)] = dict(age=age,kind='scenario-land',file=filename,anchors=[])
manifest['futureMaps']=layers
manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,separators=(',',':')))
