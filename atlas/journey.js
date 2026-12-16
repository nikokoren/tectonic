function journeyFrame(atlas,lat,lon,mode,name,day) {
   const arrival=forward=>forward?'We’ve traveled forward to':'We’ve traveled back to';
   past_stopsTable();
   function storyAt(stop,future,visit=0) {
     if(!stop.age || (!continuous && stop.caption.endpoint))return stop;
     const pool=[];
     function add(item) {
       if(item && !pool.some(c=>c.body===item.body))pool.push(item);
     }
     const raw=stop.caption;
     if(raw.endpoint && stop.age%5!==0)return stop;
     const local=!raw.endpoint && !/^(science[.]|world[.]|evidence[.]|position$|separation$|shoreChange$)/.test(raw.id);
     if(local || /^science[.]/.test(raw.id))add(raw);
     if(future){
       const {world,evidence}=atlas.manifest.futureCaptions;
       add(world[stop.age]);
       // Give each undated field note a fixed home even when a local event intervenes.
       const n=[5,25,45,65,80,95,115,130,145,160,180,200,220,240].indexOf(stop.age);
       if(n>=0)add(evidence[n]);
     }
     else {
       const pair=stories[stop.age];
       if(pair)add({id:'supplement.'+stop.age,title:pair[0],body:pair[1]});
       for(const story of atlas.stories)if(story.age===stop.age)add(story);
     }
   rotationTable();
     for(const [title,body] of extras[future?-stop.age:stop.age] || [])add({title,body});
   geographyTable();
     const place=places[future?-stop.age:stop.age];
     if(place){
       const [kind,ai,bi,x,y]=place,a=cities[ai],b=cities[bi];
       const where=n=>n===0?'the equator':Math.abs(n)+'° '+(n>0?'north':'south');
       const sites='the sites of '+a+' and '+b;
       const pair=sites[0].toUpperCase()+sites.slice(1);
       const lie=future?'would lie':'lie';
       const apart=n=>'about [km:'+n+'] apart';
       const then=future?'In this projection, ':'Here, ';
       if(kind==='match'){
         const point=future?'would sit':'sits';
         const title=Math.abs(x)<=2?'Near the equator':'A familiar latitude';
         add({title,body:'The ground beneath '+a+' '+point+' near '+where(x)+'. Follow that latitude around a globe of Earth today and you’ll pass close to '+b+'.'});
       }else if(kind==='swap'){
         const flipped=x<0 && y>0;
         add({title:flipped?'Opposite hemispheres':'Which lies farther north?',
           body:'Today '+a+' lies north of '+b+'. '+then+'the order '+(future?'would be':'is')+' reversed. The site of '+b+' '+(future?'would sit':'sits')+' near '+where(y)+', and '+a+' near '+where(x)+'.'});
       }else if(kind==='parallel'){
         const distant=x>=17000;
         add({title:distant?'Nearly half a world apart':'Along one parallel',
           body:pair+' '+lie+' '+apart(x)+', yet their latitudes '+(future?'would differ':'differ')+' by less than a degree. Today the difference is about '+y+'°.'});
       }else if(kind==='near' && y*2+150<x){
         add({title:y*4<=x?'Unexpected neighbors':'A much shorter journey',
           body:'The shortest route between '+a+' and '+b+' today stretches about [km:'+x+']. '+then+sites+' '+lie+' less than half that distance apart, about [km:'+y+'].'});
       }else{
         const nearer=kind==='near';
         add({title:nearer?'A narrower gap':'Farther afield',
           body:pair+' '+lie+' '+apart(y)+'. Trace the shortest path between them on a globe today and it measures about [km:'+x+'].'});
       }
     }
     if(!pool.length)return stop;
     // Keep the first local encounter. Shuffle the rest once per location and date.
     if(continuous || future) {
       let seed=Math.imul(Math.round(lat*1e5),73856093)^Math.imul(Math.round(lon*1e5),19349663)^(future?-stop.age:stop.age);
       // Mix nearby future ages before shuffling so adjacent dates do not favor
       // the same slot. Preserve the existing order on the past leg.
       if(future){
         seed=Math.imul(seed^(seed>>>16),0x85ebca6b);
         seed=Math.imul(seed^(seed>>>13),0xc2b2ae35);
         seed^=seed>>>16;
       }
       const first=Number(local);
       for(let i=pool.length-1;i>first;i--) {
         seed=(Math.imul(seed,1664525)+1013904223)>>>0;
         const j=first+Math.floor((seed/4294967296)*(i-first+1));
         [pool[i],pool[j]]=[pool[j],pool[i]];
       }
     }
     return {...stop,caption:pool[visit%pool.length]};
   }
   const continuous=mode==='continuous';
   const today={title:'The ground in motion',body:'The ground beneath your pin is on the move. Over millions of years, even the slow drift of a tectonic plate can carry a continent across the equator.'};
   const past=mode==='future' ? null : atlas.journey(lat,lon,false,name);
   const ahead=mode==='past' ? null : atlas.journey(lat,lon,true,name);
   const backSteps=past ? past.steps.length-1 : 0;
   const forwardSteps=ahead ? ahead.steps.length-1 : 0;
   const cycle=2*(backSteps+forwardSteps);
   if(!continuous || !cycle) {
     const route=past || ahead;
     if(!route) return null;
     const index=Math.min(day,route.steps.length-1);
     const stop=storyAt(route.steps[index],mode==='future');
     return {route,index,stop:index===0 && cycle ? {...stop,caption:today} : stop,future:mode==='future',phase:index ? arrival(mode==='future') : ''};
   }
   const offset=day%cycle;
   const future=offset>=2*backSteps;
   const route=future ? ahead : past;
   const elapsed=future ? offset-2*backSteps : offset;
   const limit=route.steps.length-1;
   const returning=elapsed>limit;
   const index=returning ? 2*limit-elapsed : elapsed;
   const lap=Math.floor(day/cycle);
   const stop=storyAt(route.steps[index],future,index===limit?lap:2*lap+Number(returning));
   // At home the selected route is the next trip. Describe the trip just completed.
   const forward=index ? future!==returning : offset!==0 || !forwardSteps;
   const phase=day ? arrival(forward) : '';
   let caption=stop.caption;
   if(index===0) {
     const visit=backSteps && forwardSteps ? 2*lap+Number(future) : lap;
     caption=[today,
       {title:'A moving address',body:'Return to the same latitude and longitude in a few million years and you may find a different piece of Earth beneath you. Our pin follows the motion of the plate.'},
       {title:'A map for one moment',body:'Trace the outline of a continent with your finger. Even if the rocks beneath it stood still, rising and falling seas would keep redrawing that line.'}
     ][visit%3];
   } else if(index===limit) {
     let reason='The model can trace this spot no further into the past.';
     if(future) reason=route.reason==='scenario' ? 'This is the last map in our projection.' :
       'The projection can take this spot no further into the future.';
     else if(route.ending?.kind==='siletzia') reason='Underwater eruptions are building Siletzia, which will form much of the foundation of the Oregon Coast Range. Our trail ends here.';
     else if(route.reason==='atlas') reason='This is the oldest reconstruction in our atlas.';
     else if(route.limit==='rotation') reason='Older maps lack the record of plate motion we need to place your pin.';
     if(!stop.caption.endpoint && route.ending?.kind!=='siletzia'){
       const edge=future?'Our projection ends here.':route.reason==='atlas'?'This is our oldest map.':'We can’t trace this spot any further.';
       caption={...stop.caption,turn:' '+edge+(limit===1?' Tomorrow we’re home.':' Tomorrow we turn back.')};
     }else if(route.ending?.kind==='siletzia'){
       const body=[reason,
         'Between about 56 and 49 million years ago, lava built much of the volcanic foundation of the Oregon Coast Range. We stop within that interval.',
         'The lava erupting offshore will become part of Oregon. We stop here because the age of this volcanic region is better known than the history of any one spot.'
       ][lap%3];
       caption={title:'As far back as we can go',body:body+' Tomorrow we start back toward the present.'};
     }else caption={title:future ? 'As far ahead as we can go' : 'As far back as we can go',
       body:reason+(limit===1 ? ' Tomorrow we return to the present.' : ' Tomorrow we start back toward the present.')};
   }
   return {route,index,stop:{...stop,caption},future,phase};
 }
