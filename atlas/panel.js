(function(panel) {
 const settings=panel.dataset;
 const field=name=>panel.querySelector('.tectonic-'+name);
 const enabled=(value,fallback)=>value ? ['true','yes'].includes(value) : fallback;
 const frame=panel.parentElement.classList;
 const full=frame.contains('tectonic-full'), quad=frame.contains('tectonic-quadrant');
 const tall=frame.contains('tectonic-half_vertical'), spread=full||quad;
 const add=(name,classes)=>field(name).classList.add(...classes.split(' '));
 frame.add('h--min-0',quad?'px--1':'px--2',quad?'py--0.5':spread||tall?'py--2':'py--1');
 const cols=full?5:quad?12:tall?1:4, land=full?3:quad?5:1;
 panel.classList.add('grid--cols-'+cols,'portrait:grid--cols-1',quad?'gap--xsmall':'gap--small');
 add('map','col--span-'+land+' portrait:col--span-1');
 add('column','col--span-'+(tall?1:cols-land)+' portrait:col--span-1');
 if(!tall&&!spread){
   panel.classList.add('lg:landscape:grid--cols-3');
   add('column','lg:landscape:col--span-2');
 }
 // The narrow half-vertical portrait uses the whole width for the story.
 const split=spread?'portrait:':tall?'landscape:':'';
 add('copy',split+'grid '+split+'grid--cols-3 '+split+'gap--small');
 add('date','self--center');
 if(tall||quad)for(const name of ['period','direction'])add(name,'col--span-3');
 add('time','self--center');
 add('story',split+'col--span-2 '+split+'flex '+split+'flex--row '+split+'flex--stretch-y '+split+'gap--small self--center');
 if(spread)add('time','flex flex--row flex--left gap--small portrait:block');
 const vertical='divider--v divider--on-white flex-none h--auto self--stretch';
 if(split) {
   add('rule','divider--h divider--on-white '+split+'hidden '+(quad?'my--0.5 lg:my--1':'my--2'));
   field('rule').insertAdjacentHTML('afterend','<div class="hidden '+split+'block '+vertical+'"></div>');
 } else add('rule',vertical);
 const sizes=full
   ? ['value--xlarge lg:value--xxlarge','title--large lg:title--xlarge','description--xlarge lg:description--xxlarge']
   : quad
   ? ['value--base lg:value--large portrait:value--small lg:portrait:value--base','title--small lg:title--base','description--base lg:description--large']
   : ['value--large lg:value--xlarge','title--base lg:title--large','description--large lg:description--xlarge'+(tall?' lg:portrait:description--xxlarge':'')];

 add('head',sizes[1]+(quad?' hidden lg:block portrait:block':' block'));
 add('body',sizes[2]);
 add('period',quad?'label--base lg:label--large':'label--large lg:label--xlarge');
 for(const name of ['unit','direction'])add(name,quad?'label--small lg:label--base':'label--base lg:label--large');
 const rad=Math.PI/180;
 /* CAPTIONS */
 function texture(img) {
   const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
   const g=c.getContext('2d');g.drawImage(img,0,0);
   return g.getImageData(0,0,c.width,c.height);
 }
 function terrainShade(sample,x,y) {
   if(sample<80)return 240;
   if(sample<230)return (x+y)%5===0?108:215;
   return (x+2*y)%7===0?100:178;
 }
 const key=field('key');
 add('key','flex--row flex--wrap flex--right gap--xsmall pt--0.5');
 for(const entry of key.children)entry.className='flex flex--row flex-none flex--center-y gap--[3px]';
 for(const [i,swatch] of [...key.querySelectorAll('canvas')].entries()) {
   const ctx=swatch.getContext('2d');
   for(let y=0;y<swatch.height;y++) for(let x=0;x<swatch.width;x++) {
     const shade=x*y && x<11 && y<7?terrainShade([32,183,255][i],x,y):0;
     ctx.fillStyle='rgb('+shade+','+shade+','+shade+')';ctx.fillRect(x,y,1,1);
   }
 }
 /* DRAW */
 try {
   const {atlas,visibleLabels}=window.tectonicAtlasV2;
   const mode=['past','future'].includes(settings.direction) ? settings.direction : 'continuous';
   const coords=settings.coordinates ? settings.coordinates.split(',') : [settings.lat,settings.lon];
   if(coords.length!==2 || coords.some(v=>!v.trim())) throw new RangeError();
   const frame=journeyFrame(atlas,Number(coords[0]),Number(coords[1]),mode,settings.locationName,dayIndex());
   if(!frame) throw Error('No plate region matched these coordinates. Try another location.');
   const {route,index:i,stop:s,future,phase}=frame;
   let tex=null;
   field('direction').textContent=phase;
   field('period').textContent=interval(s.age,future);
   const today=full?'value--xlarge lg:value--xxlarge portrait:value--base lg:portrait:value--large'
     :quad?'value--base lg:value--large portrait:value--xsmall lg:portrait:value--base'
     :'value--base lg:value--large';
   add('age',s.age?sizes[0]:today);
   field('age').textContent=s.age || 'Today';
   field('unit').textContent=s.age?(future?'million years from now':'million years ago'):'';
   const copy=displayCaption(s.caption,settings.units);
   field('head').textContent=copy.title;field('body').textContent=copy.body;
   field('note').textContent=s.geography.kind==='scenario-land'?'Modern land moved by the plate model':s.geography.kind==='elevation-estimate'?'Land estimated from elevation':s.geography.kind==='position-only'?'Position only':'';
   if(field('note').textContent)add('note',quad?'lg:mt--1':'mt--1');
   const paint=()=>draw(s,route.steps.slice(0,i+1),visibleLabels(s.geography,s.lat,s.lon),tex);
   function fit() {
     const body=field('body'), preferred=sizes[2].split(' ');
     body.classList.remove('description--large','description--base');
     body.classList.add(...preferred);
     // Keep the larger view size whenever the complete caption fits.
     for(const level of ['large','base']) {
       if(field('copy').offsetHeight<=panel.clientHeight)break;
       body.classList.remove(...preferred,'description--large');
       body.classList.add('description--'+level);
     }
     paint();
   }
   let lastGeometry='';
   function fitIfChanged() {
     const key=[panel.clientWidth,panel.clientHeight,field('map').clientWidth,field('map').clientHeight].join('/');
     if(key===lastGeometry)return;
     lastGeometry=key;
     fit();
   }
   fitIfChanged();
   const resize=new ResizeObserver(fitIfChanged);
   resize.observe(panel);resize.observe(field('map'));
   if(document.fonts.status==='loading')document.fonts.ready.then(fit);
   if(s.mapUrl) {
     const img=new Image();
     img.crossOrigin='anonymous';
     img.onload=()=>{
       try { tex=texture(img);paint(); }
       catch { field('note').textContent='Coastline unavailable'; }
     };
     img.onerror=()=>{field('note').textContent='Coastline unavailable';};
     img.src=s.mapUrl;
   }
 }catch(e){field('body').textContent=e instanceof RangeError?'Check latitude and longitude in recipe settings.':e.message.startsWith('No plate')||e.message.startsWith('Choose a valid')?e.message:'The atlas could not be loaded. Try refreshing this recipe.';}
})(document.currentScript.previousElementSibling);
