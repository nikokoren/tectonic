# The last two stops

The age and the pin stay on the ordinary globe. On the penultimate screen, the caption still belongs to that day. A small line below the date gives the age of the final stop. The last screen reads **Final stop** and gets a closing caption of its own.

## Endings from the coordinate trials

### Munich · 540 million years ago

**Home before the Cambrian**

> On our oldest map, the ground beneath modern Munich lies about 33° south of the equator. Animals are already leaving trails on the seabed. The Cambrian explosion is still about a million years away.

The shared 540-million-year finale uses the pin’s reconstructed latitude. The traces on the seabed describe Earth at that time. The same ending works for an inland pin. [Natural History Museum](https://www.nhm.ac.uk/discover/news/2025/july/complex-animals-living-before-cambrian-explosion.html)

### Portland · 54 million years ago

**Before the coast of Oregon**

> Off the west coast of North America, underwater volcanoes are building a vast pile of lava. In a few million years it will become part of the continent. Some of that volcanic rock will form the Coast Range west of modern Portland.

The previous screen retains the walking whales at 50 million years and announces the short jump to 54 million years. The finale describes a regional event in western Oregon. It makes no claim to date the bedrock under a particular address. [US Geological Survey](https://www.usgs.gov/publications/geologic-history-siletzia-a-large-igneous-province-oregon-and-washington-coast-range)

### Reykjavík · 15 million years ago

**The last place we can put a pin**

> On this map we can still place the region around modern Reykjavík about 64° north of the equator. Earlier in its history, the plate maps give us too little to say where it was.

This route has a last regional position at 15 million years. The available fixture gives no more specific reason for the cutoff.

### Honolulu · modern world

**One dot on the map**

> Here is your pin on the modern globe. The older plate maps give us too little to say where this spot used to be.

The tested rewind has one supported position. It opens directly on this card, without a countdown or a promise of a jump.

### Reston · possible future · 250 million years ahead

**A quarter of a billion years from home**

> On the last map of this possible future, the ground beneath modern Reston lies about 26° north of the equator. Travel the same distance back in time from the modern world and you would go right past the first dinosaurs.

The scenario ends 250 million years ahead. The dinosaur comparison supplies a familiar measure of that time span. [US Geological Survey](https://pubs.usgs.gov/gip/dinosaurs/when.html)

## Other endings a pin can reach

These examples exercise the remaining paths in the selector. The example latitude of 30° N is illustrative. A real route supplies its own final position.

### The atlas ends at a different age

**The oldest map**

> Our oldest map places your spot about 30° north of the equator. This is as far back as this atlas goes.

Use for a published atlas horizon other than 540 million years.

### The plate region ends on this map

**Where we lose the trail**

> This is the oldest map on which we can identify this piece of the plate. On earlier maps we can no longer pick it out, so we leave the pin here.

Use when the reconstruction records the end of validity for the region that contains the pin.

### A plate movement is missing

**One last fix**

> We can still place your region about 30° north of the equator. Farther back, the record of how its plate moved has a gap, and we lose our fix.

Use when a required rotation is unavailable. The final screen uses the last supported position before the gap.

### Local geology sets a limit, with no specific event caption

**Where the local trail ends**

> We can follow this region as far back as this map. Farther back, we would have to guess which piece of the ancient Earth to follow.

Use when an editorial limit is documented but the route has no matching event caption.

### A shorter future scenario

**The last globe in this future**

> On the last map of this possible future, your spot lies about 30° north of the equator. That would put it about 11 degrees closer to the equator than it is on the modern map.

Use the scenario’s actual last date. The latitude comparison adapts when the pin moves closer to the equator, moves away, or stays at about the same distance.

### The pin drops out before the future scenario ends

**Where the projection ends**

> In this possible future, your spot has reached the last map that still follows its part of the plate. Beyond this point the projection gives us no position for the pin.

The scenario may continue for other coordinates.

### A future journey with only a modern position

**Home, for now**

> Here is your pin on the modern globe. The future maps give us no later position for this spot.

Use when the chosen direction has no supported position beyond the modern globe.

### The reason for the cutoff is unknown

**The last map on this trail**

> The final map in this journey places your spot about 30° north of the equator. This is where we leave the pin.

Use when the route has a valid last position and its endpoint metadata is missing.

## When the last stop is a geological event

Choose one of these only when a source establishes the event, its age and its connection to this site or region. A coastline change or the last rotation alone cannot identify how rock formed. A region can include much older rocks than the island, sediment or lava visible at the surface.

### Surtsey · November 1963

**The day the sea gained an island**

> Off the coast of Iceland, an eruption breaks the surface of the Atlantic. This is the first glimpse of Surtsey, an island people will watch take shape over the next four years.

A historical island emergence can precede the first ordinary five-million-year stop. Display the calendar date on the globe. This is a sourced writing example. The eight saved routes do not include a Surtsey reconstruction. [UNESCO](https://whc.unesco.org/en/list/1267/)

### Ocean floor forms at a spreading ridge

**Where this ocean floor begins**

> Two plates are pulling apart along a ridge on the ocean floor. Magma rising between them cools into solid rock. This is the patch of seafloor that your pin will follow all the way to the modern world.

Use only with a dated local ocean-crust age and evidence of spreading. A pin that simply happens to be offshore uses the ordinary model ending. [US Geological Survey](https://pubs.usgs.gov/gip/dynamic/developing.html)

### A volcanic island first breaks the surface

**When the island breaks the surface**

> An underwater volcano has grown tall enough to break the surface. For the first time, there is an island where there used to be open water.

An eruption under water and the emergence of an island can have different dates. Use the date of emergence. [UNESCO’s documented example](https://whc.unesco.org/en/list/1267/)

### A piece of crust joins a continent

**A new piece of the continent**

> A block of crust carried here by a moving plate is joining the edge of a continent. We can follow it from this meeting place all the way to the modern map.

This ends the local chapter at a documented collision. The arriving crust already existed. [US National Park Service](https://www.nps.gov/subjects/geology/plate-tectonics-accreted-terranes.htm)

## Short journeys and partial steps

**One jump from home**

> There is one jump on this trail. The next map takes us straight to the final stop.

With two valid positions, the opening screen announces the final date. With one position, the single screen is the ending. A documented event or model limit between ordinary stops keeps its actual date. A missing coastline at one age leaves the pin’s journey intact if the plate position is still supported. A failed data load or an unassigned pin has no verified last position and belongs in the setup or retry state.

## Using the captions

The selector uses the route direction, its reason for stopping and its final age. An optional `place` supplies the modern place name. An optional `limit` identifies a region boundary or a missing rotation when that information is known. A sourced local event uses `reason: "regional"` and an `ending` object containing `kind`, `age`, `sources` and an optional `dateLabel`. Set the event only after matching its location and age. The supported event kinds are `siletzia`, `surtsey`, `ridge`, `island` and `accretion`. The prototype has one annotated regional route, Portland. Other places work with the ordinary endings without ongoing local research.
