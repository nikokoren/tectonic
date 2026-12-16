function displayCaption(caption,system) {
   const imperial=system==='imperial';
   const words=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
   function measure(value,type,qualifier='') {
     const units={
       km:[1/1.609344,'kilometer','mile'],m:[1/0.3048,'meter','foot'],
       cm:[1/2.54,'centimeter','inch'],cmYr:[1/2.54,'centimeter','inch'],
       m2:[1/0.09290304,'square meter','square foot'],C:[1.8,'degree Celsius','degree Fahrenheit']
     };
     const [factor,metric,us]=units[type];
     let n=Number(value);
     if(imperial) {
       n=n*factor+(type==='C'?32:0);
       const step=type==='C'?1:Math.abs(n)>=1000?100:Math.abs(n)>=50?10:Math.abs(n)>=5?1:0;
       const round=qualifier==='more than '?Math.floor:qualifier==='less than '||qualifier==='within '?Math.ceil:Math.round;
       n=step?round(n/step)*step:Number(n.toPrecision(2));
     }
     let unit=imperial?us:metric;
     if(Math.abs(n)!==1) unit=unit.includes('degree')?unit.replace('degree','degrees'):unit.endsWith('foot')?unit.replace('foot','feet'):unit==='inch'?'inches':unit+'s';
     const number=words[n] || (n===60?'sixty':n.toLocaleString('en-US',{maximumSignificantDigits:8}));
     return (qualifier || (imperial?'about ':''))+number+' '+unit+(type==='cmYr'?' a year':'');
   }
   const distance=imperial?'miles':'kilometers';
   // An override can keep the atlas title or supply a replacement pair.
   const byTitle={"Sydney on the equator":["Sydney near the equator","Sydney and Cape Town share almost the same latitude today. Here the site of Sydney would lie just 0.5° north of the equator."],
"Footprints in the ash":"In about 1.4 million years, three of our early relatives will walk across wet volcanic ash in what is now Tanzania. Another dusting of ash will cover their tracks. At Laetoli, we can still follow them.",
"The ice takes hold":["Ice takes hold","For some four million years, snow has been piling up in East Antarctica. An ice sheet now blankets much of the land. Farther west, stretches of coast remain bare."],
"The dinosaurs that survived":"A million years have passed since an asteroid struck what is now Mexico. One branch of the dinosaur family has survived. Every sparrow, penguin and hummingbird belongs to it.",
"The dinosaurs are still here":["Four million years to go","Giant dinosaurs still browse among the trees. In four million years, an asteroid will strike what is now Mexico. Of all the dinosaurs, only the birds will survive."],
"A compass that keeps pointing north":["A remarkably steady compass","Earth’s magnetic field occasionally reverses. Yet in the rocks being formed during this stretch of the Cretaceous, one polarity dominates for nearly 40 million years."],
"The dinosaurs are newcomers":["The first dinosaurs","In what is now Argentina and Brazil, some of the earliest known dinosaurs are making their appearance. The asteroid that will end the reign of the giants is still more than 160 million years away."],
"After the greatest extinction":["The last trilobite","For nearly 270 million years, trilobites scuttled across the ocean floor. Two million years ago, vast eruptions in Siberia helped trigger the greatest mass extinction in Earth’s history. Not one trilobite survived."],
"Twice around the Milky Way":"The Sun carries Earth around the center of our galaxy roughly once every 230 million years. By the time humans appear, our planet will have made almost two more complete circuits.",
"An ocean between Scotland and England":["An ocean across Britain","Stand on the shore of the Scottish Highlands and look toward England. Between the two lies an ocean with a name of its own, Iapetus."],
"Before the Cambrian explosion":["Tracks in the mud","Animals already leave trails in the soft mud of the seabed. In the coming Cambrian, trilobites will shed their hard outer shells as they grow. Many of these empty shells will become fossils."],
"Brazil turns south":"In this projection, the site of Rio de Janeiro lies 5.6° south of the equator. On the map for 100 million years from now, it lies just 1.3° south.",
"Back across the equator":["Quito crosses back","Quito starts almost on the equator. In this projection its patch of ground swings as far as 17.9° north before turning back. Here it would lie just across the line, at 1.2° south."],
"Almost back to Sydney’s latitude":["Sydney swings south","On the map for 75 million years ahead, the site of Sydney lies almost on the equator. Here it has swung back to 32.3° south, remarkably close to its starting latitude of 33.9° south."],
"The equator reaches eastern India":"The ground beneath Kolkata lies at 22.6° north today. In this projection the equator passes close to the site of the city.",
"Sea monsters in the middle of Kansas":["A sea over Kansas","Marine reptiles swim over what is now Kansas. Their bones settle into soft, chalky mud, hundreds of [distance] from the nearest patch of ocean on a modern map."],
"Australia begins to leave Antarctica":["Australia slips away","A little more ocean floor forms between Australia and Antarctica each year. You could easily span a year’s growth with a fingertip. In time, a whole ocean will lie between them."],
"Halifax has a Moroccan neighbour":["Across a narrow divide","In this reconstruction, the sites of Halifax and Casablanca lie about [km:300] apart. The Atlantic will open between them."],
"A forest buried in a single ashfall":["Buried in a single ashfall","In about two million years, volcanic ash will bury a forest in what is now China. At Wuda, researchers have mapped more than [m2:1000] of it, tree by tree."],
"Glaciers across a joined southern world":["Ice across Gondwana","Glaciers drag stones across the bedrock of Gondwana, leaving long grooves. Traces survive in southern Africa and South America, on shores now thousands of [distance] apart."],
"Eleven metres from a single tree":["A tree leaves its mark","In what is now New York, roots stretch [m:11] from a single tree. The tree itself is long gone, but you can still trace the shape of its roots across a quarry floor."],
"Australia heads north":"A line drawn from Perth to Beijing today stretches about [km:8000]. As Australia drifts north, their sites could lie about [km:6900] apart.",
"Across the South Atlantic":"Rio and Accra are [km:5600] apart today. In this scenario the Atlantic widens, leaving [km:6800] between them.",
"Across the Indian Ocean":["A shorter crossing","Perth and Mumbai lie about [km:7300] apart today. In this projection, the shortest route between their sites would be about [km:900] shorter."],
"A wider South Atlantic":"A seabird flying the shortest route from Cape Town to Buenos Aires today would cover about [km:6900]. In this projection the same journey between those sites would stretch to about [km:10900].",
"The Atlantic gap narrows again":["The Atlantic narrows","The gap between Boston and Dakar is narrowing in this scenario. Over the 25 million years leading up to this map, the distance between their sites would fall from about [km:7700] to about [km:6400]."],
"A longer way across the Pacific":["Across the Pacific","The shortest route from Vancouver to Tokyo today covers about [km:7600]. On this map, even the shortest route between the two sites would stretch to about [km:13100]."],
"Almost opposite sides of Earth":["Opposite sides of Earth","Halfway around Earth is about [km:20000]. In this scenario the sites of Mexico City and Tokyo would lie about [km:19000] apart, almost as far apart as two places can be."],
"West Africa closer to New England":["Dakar draws closer","Dakar and Boston would be [km:2500] apart in this scenario. Today the gap is [km:5900]."],
"The last gap between the Americas":["A bridge between continents","A narrow sea still separates the Americas at Panama. In about two million years, an animal will be able to walk from North America to South America. A fish, meanwhile, will have lost its shortcut."],
"Before the Grand Canyon":"In about five million years, the Colorado River will begin carving a continuous canyon across northern Arizona. Some of the rock in its path is already more than a billion years old.",
"A giant shark roams the oceans":["A tooth the size of your hand","Hold up your hand, fingers together. You’re looking at the approximate size of a single tooth of megalodon, a shark large enough to hunt whales."],
"Antarctica before the great freeze":["Ice takes hold","In about a million years, a vast ice sheet will spread across Antarctica. Far out at sea, tiny shells buried in the mud will record the change in their chemistry."],
"The dogleg in Hawaii’s chain of volcanoes":["A bend beneath the Pacific","Deep in the Pacific, a chain of volcanoes has changed course. Follow the younger peaks southeast and, millions of years from now, you’ll come to Hawaii."],
"India runs into Asia":["A sea on a summit","India has crossed an ocean and is pressing into Asia. The collision will lift part of the old seabed so high that one day, on the summit of Everest, climbers will find the remains of sea creatures."],
"A new ocean floor between Greenland and Norway":["The first stretch of ocean","Greenland and Norway are drawing apart. Each fresh strip of lava that cools on the seabed between them adds a little more to the width of the North Atlantic."],
"The stones on both sides of the sea":["Stepping stones for a giant","As lava cools in Northern Ireland and Scotland, it cracks into tall columns. At Fingal’s Cave, you can see them from the side. At the Giant’s Causeway, you can walk across their tops."],
"India is still attached to Madagascar":["India’s traveling companion","India is still joined to Madagascar. In a few million years it will break free and continue north. Its eventual collision with Asia will raise the highest mountain range on Earth, the Himalayas."],
"Cliffs made by plankton":["The making of Dover","A gentle shower of chalk is falling through the sea. Each tiny plate came from a microscopic alga near the surface. Much of the white rock in England’s cliffs of Dover will be made of these plates."],
"What colour was a dinosaur?":["Stripes on a dinosaur","A little dinosaur runs through what is now China, trailing a feathered tail. Enough pigment will survive in the fossil for us to make out the pattern. Its tail is striped."],
"India leaves Antarctica behind":["India heads north","India is pulling away from Antarctica. Bands of magnetized rock forming on the ocean floor between them will allow geologists to date the beginning of that extraordinary journey."],
"Africa and Antarctica part company":["Gondwana splits","Deep cracks are opening in Gondwana. As Africa and Antarctica drift apart, a new ocean floor will grow between them, part of what we now call the Indian Ocean."],
"The Atlantic begins as a crack in Pangaea":["A cliff beneath the ground","As Pangaea splits, molten rock forces its way between layers of stone near the site of New York City. One edge of that buried sheet will become the Palisades, the cliffs overlooking the Hudson."],
"Before the Eye of Quebec":["An eye in the landscape","In about a million years, an asteroid will strike what is now Quebec. Much of the crater will wear away. A ring of water in modern Canada still traces its outline so clearly that astronauts can see it."],
"When the rains come":"Across much of Pangaea, water is scarce. In about a million years the rains will grow heavier, easing the drought in a series of wet spells spread over roughly two million years.",
"When India and Antarctica shared a forest":["Leaves in the ice","India and Antarctica share a forest. Much later, the fossil leaves that Captain Scott’s expedition collects in Antarctica will match leaves found in India."],
"Europe and Asia meet in the Urals":["The rise of the Urals","On the eastern edge of ancient Europe, a collision is folding rock into mountains. Along much of their length, the Urals will one day mark the boundary between Europe and Asia."],
"The collision that builds Pangaea":["Mountains at the seam","As Pangaea comes together, the ground buckles where the continents meet. Part of the mountain chain rising along that seam will survive in eastern North America as the Appalachians."],
"Why a Kentucky cave has shark fossils":["Sharks in a cave","Sharks swim over what is now Kentucky. Long after the sea has gone, underground rivers will carve Mammoth Cave into the old seabed. The remains of the sharks are still in its walls."],
"The last armoured fish":["The last placoderms","Plates of bone shield the heads and shoulders of fish called placoderms. In about six million years, the last of these armored fish will disappear in a mass extinction."],
"A year with about 400 days":["A year of 400 days","Earth spins a little faster here. Fine growth ridges on Devonian corals suggest that a year once held about 400 shorter days."],
"A fungus caught inside a plant":["A fungus in a fossil","In about three million years, water from Scottish hot springs will turn a patch of plants to stone. In a thin slice of one stem, a microscope reveals even the delicate threads of a fungus."],
"An ocean closes along the Scottish border":["The sea between neighbors","The last of the ocean separating Scotland from England is disappearing. Geologists can still trace the buried seam where the two sides met, close to the modern border."],
"What could burn before there were forests?":["Fire before forests","There isn’t a tree in sight, yet the ground is alight. In Wales, tiny tubes preserved as charcoal reveal some of the strange growths that fed the flames."],
"Meteorites in a Swedish quarry":["Meteorites underfoot","An asteroid has broken up between Mars and Jupiter. Some of the fragments settle on a seabed in what is now Sweden. More than a hundred will turn up in a single quarry that produces floor tiles."],
"The first green traces on land":["A land of tiny plants","You could fit some of the earliest evidence of land plants on a microscope slide. Tiny spores in rocks from Argentina tell us that plants are growing here long before the first trees."],
"A feast in the open sea":"A mouthful of seawater can contain a multitude of tiny drifting organisms. As plankton flourish, more and more kinds of animals make a living simply by straining them out.",
"A seabed in the Canadian Rockies":["What bones leave out","Soft bodies usually vanish without a trace. Here, fine mud preserves even the most delicate creatures. One day this seabed will lie high in the Canadian Rockies."],
"Before Pangaea, there is Gondwana":["The making of Gondwana","Gondwana is taking shape. Land that will one day lie as far apart as Brazil, India and Australia is coming together in a single vast continent."],
"An equatorial city heads north":["Quito leaves the equator","The equator passes so close to Quito that the city is almost on the line. In this projection the ground beneath it would have traveled well into the Northern Hemisphere, to 5.1° north."],
"Chicago north of the 49th parallel":["Chicago heads north","Chicago lies at 41.9° north. By now, its patch of ground could have crossed the 49th parallel, the line that marks much of the border between the US and Canada, and reached 50.2° north."],
"Peru reaches the equator":["The equator reaches Lima","Lima lies well south of the equator today. In this projection the site of the Peruvian capital would lie just across the line, at 0.2° north."],
"India changes latitude":["Mumbai in the tropics","Mumbai already lies in the tropics, at 19.1° north. In this projection the ground beneath the city would have covered more than two thirds of the distance to the equator, reaching 5.6° north."],
"London moves north":["London heads north","London lies well south of Edinburgh today. In this scenario, the ground beneath London would reach 60.4° north, well beyond the latitude of Edinburgh on a modern globe."],
"Tokyo changes hemispheres":["Tokyo crosses the line","Tokyo lies at 35.7° north today. In this projection the ground beneath the city would cross the equator, coming to lie 0.7° south of it."],
"An equatorial latitude for Beijing":["Beijing near the equator","Today, Beijing lies almost 40 degrees north of the equator. In this projection, less than a single degree would separate the two."],
"Senegal far to the north":["Dakar heads north","The ground beneath Dakar, at 14.7° north today, would reach 57.2° north in this projection. That would put this piece of Senegal farther north than Edinburgh is today."],
"The equator reaches the Cape":["The Cape crosses the line","Cape Town lies near the southern tip of Africa, at 33.9° south. In this scenario even this stretch of the continent has crossed the equator, reaching 0.6° north."],
"Listening to bedrock":"Bolt a GPS receiver to solid rock and leave it there. Year after year, its changing address will betray the slow movement of an entire plate.",
"A ship that drilled through the seabed":["A ship tests an idea","The crew of the Glomar Challenger drilled into the seabed on both sides of the Mid-Atlantic Ridge. The farther they went from the ridge, the older the fossils just above the volcanic rock."],
"Earthquakes draw a cross section":["A plate revealed by tremors","Near an ocean trench, the earthquakes on one side occur deeper and deeper beneath the surface. Plot them in cross section and a shape emerges, the curve of a sinking plate."],
"Matching stripes across a ridge":["Stripes on the seabed","Tow a magnetic sensor across an ocean ridge and you can pick out a series of invisible stripes in the rock. On the other side of the ridge, the pattern repeats in reverse."],
"The same fossil leaves on distant continents":["A leaf joins continents","The same distinctive fossil leaves turn up in India and Antarctica. Fit the continents back together and the scattered remains of the tree Glossopteris begin to make sense."],
"How fast did the seabed grow?":["A speedometer in stone","A magnetic stripe on the seabed records where a ridge made fresh crust. Its age and distance from the ridge reveal how fast that stretch of seabed moved away, on average."],
"Why old ocean floor is rare":["Where old seabed goes","At the crest of an ocean ridge, new crust forms. Thousands of [distance] away, a trench can swallow it again. Little wonder that so much of the ocean floor is young."],
"A clue older than satellites":["Before satellites","Long before anyone could watch a continent move from space, geologists had a simpler clue. Rock formations on opposite sides of the Atlantic fit together like the torn edges of a single page."],
"Whales still walk on land":"In what is now Pakistan, Pakicetus walks on four legs beside freshwater streams. A distinctive bone in its ear gives away its identity. This is one of the earliest known whales.",
"A rainforest in the dark":"A core drilled off West Antarctica reveals a tangle of roots from around this time. A temperate rainforest grew so close to the South Pole that it spent months each winter in darkness.",
"Reading the youngest islands":"At one end of the Hawaiian chain, volcanoes are still building islands. The ages of older peaks reveal how the Pacific Plate moved relative to the hot spot below."};
   const edit=Object.hasOwn(byTitle,caption.title)?byTitle[caption.title]:null;
   const [title,body]=Array.isArray(edit)?edit:[caption.title,edit??caption.body];
   function format(text) {
     // Older atlas releases supply UK spellings. Keep raw lookup keys and user names intact.
     return text.replace(/colour/g,'color').replace(/armour/g,'armor').replace(/travelled/g,'traveled')
       .replace(/magnetised/g,'magnetized').replace(/neighbour/g,'neighbor').replace(/centre/g,'center')
       .replaceAll('[distance]',distance)
       .replace(/(about |roughly |within |more than |less than )?\[(km|m|cm|cmYr|m2|C):(-?[\d.]+)\]/g,(_,prefix,type,n)=>measure(n,type,prefix))
       .replace(/(about |roughly |within |less than )?([\d,]+) (?:kilometres|kilometers|km)\b/g,(_,prefix,n)=>measure(n.replaceAll(',',''),'km',prefix));
   }
   // The optional name is user text, even when it looks like a measurement.
   if(caption.id==='modernLatitude') return {title,body};
   const boundary=caption.id==='nearHome'?body.lastIndexOf(' would lie '):-1;
   let rendered=boundary<0?format(body):body.slice(0,boundary)+format(body.slice(boundary));
   if(caption.id==='neighbour')rendered=rendered.replace('The ground beneath your pin and the ground beneath modern ','Your pin and the site of modern ');
   if(caption.id==='equator')rendered=rendered.replace('At this point the ground beneath your pin lay','The ground beneath your pin lies').replace('Its latitude today is','Today that same ground lies at');
   if(boundary>=0) {
     const subject=body.slice(0,boundary).replace('After 50 million years, ','In this projection, ');
     rendered=subject+format(body.slice(boundary)).replace(' from its starting point.',' from its present position.');
   }
   return {title:format(title),body:rendered+(caption.turn || '')};
 }
