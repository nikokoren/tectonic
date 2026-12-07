# Recipe brief

## The daily experience

An installation starts at the present. The user enters arbitrary latitude and longitude and can turn on a trail to see the stops already visited. A low-refresh e-ink globe keeps the user’s place in view. The default editorial itinerary rewinds in five-million-year steps. A future itinerary follows a separately labelled possible arrangement of the continents.

A reader should be able to glance at the screen and see where and when they are. At reading distance there is a headline and one caption, usually two or three sentences. The prototypes explore an 800 × 480 layout. The visual hierarchy, tone and rendering on both TRMNL OG and X still need on-device review.

## What we learned from reading complete journeys

The generic narrator started with 163 passages. Even when the repetition checks passed, several consecutive captions could still describe distances, latitudes or the nearest coast. Keep the local observations for days when the map reveals a change or an interesting comparison. Mix in dated science stories that make the ancient world feel different.

- Treat the displayed date as the narrator’s present. Use “modern Pakistan” or “on a modern map” when referring to the reader’s own time.
- Use “we just passed” when the jump actually crossed the event. Give important changes two screens when the reader benefits from seeing both sides.
- Give enough context for someone who missed yesterday’s screen. Name the event, explain its consequence and place it in time. Keep the underlying fact clear before polishing the natural-history narration.
- Stories about another place stay on the ordinary globe view. The caption names the place where the evidence comes from. A location in a global reconstruction alone cannot establish what lived at the user’s pin.
- Reserve a short local ending for places where the underlying rock has a well-understood origin. For a coast close to the map’s resolution, describe the shore cautiously.

## Who were my neighbours?

Users may pick any coordinates. A curated set of recognizable cities supplies potential comparisons. Reconstruct the reference sites and the user’s point in the same frame and favour pairs that are surprisingly close at this stop compared with their modern separation. Use the ground under the cities as the subject of the caption.

At 205 million years ago the model puts the sites of Halifax and Casablanca about 312 km apart, compared with about 4,884 km today. This is a worked example. Reference-city coverage, useful thresholds and how often the feature appears remain open.

## Atlas spread

Atlas spread is the selected baseline. The selected location name appears beside its reconstructed pin on the globe by default. The Location name setting hides the text while keeping the pin visible. Full landscape screens give roughly 60% of the width to the globe and 40% to the story. Every layout stacks the geological interval, age number and “million years ago” on a shared left edge. Smaller panels give the globe as much room as the date and a complete caption allow. The path setting controls the route line on the globe. “Show title bar” defaults to off. When enabled, the native TRMNL title bar sits below the layout with “Tectonic Time Machine” on the left and the selected location name on the right, independently of the globe label.

The [layout workshop](../prototypes/layout-workshop.html) is the current design tool. Start with the globe and story, then place individual data items from the parts tray. Continent names are off by default. Each callout points to a verified land anchor at the displayed age. Moving its text box preserves that anchor and redraws its leader line. The two fixed X panels are on hold.

The [earlier design preview](../prototypes/layout-studies.html) compares two optional panels for a full-screen X with the extra panel switched off as a reference. Both panels fit either orientation. The OG and mashups use the core composition.

- **Ancient neighbours.** A diamond marks a reference city’s reconstructed site on the main globe. Two bars compare its great-circle distance from the user’s pin at the displayed stop and on a modern map. The Munich example follows St. John’s, Newfoundland, using modern coordinates 47.56° N, 52.71° W and PALEOMAP plate 108. Against Munich on plate 305, the model gives about 1,848 km at 300 million years, 4,213 km at 20 million years and 4,652 km on a modern map. Display values round to the nearest 50 km. This is a fixed pair for comparing layouts.
- **Local coastlines.** Two north-up, azimuthal equidistant maps centre on the selected site at the displayed age and in modern geography. Both use the same scale and the same PALEOMAP coastline series. Hatching marks water. The 500 km scale is calibrated at the centre of each map.

## Hosting proposal

Keep the source in GitHub and serve a versioned, prebuilt atlas from Cloudflare Pages. Shared assets would contain maps by age, a plate-region lookup, rotations and editorial content. TRMNL would use installation settings and a start date to select the stop and draw the pin and optional trail. A small static day-of-year polling file could trigger the daily refresh. This approach would avoid a per-install database and live geology API calls. The render and automatic next-day rollover still need testing on TRMNL.

## Open decisions

1. Read the integrated journeys at device scale. The review catalogue has 77 captions across 65 ages. Each story can carry a modern evidence site and plate ID separately from the region the event affected. A location-based selector is a later design decision. The four longest sequences now reach 540 million years with at most two location captions between older science stories. Extending an itinerary beyond 540 requires both dated coverage and a checked reconstruction for the added stops.
2. Compare the revised Atlas spread on physical OG and X displays. Use exported workshop arrangements to choose the extra information and label placement.
3. Select reference cities and verify more neighbour pairings, including locations close to plate boundaries.
4. Review the [closing captions](journey-endings.md) on the device. Playback after the final screen remains open. Verify future map assets separately from future pin coordinates.
