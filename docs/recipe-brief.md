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

## Hosting proposal

Keep the source in GitHub and serve a versioned, prebuilt atlas from Cloudflare Pages. Shared assets would contain maps by age, a plate-region lookup, rotations and editorial content. TRMNL would use installation settings and a start date to select the stop and draw the pin and optional trail. A small static day-of-year polling file could trigger the daily refresh. This approach would avoid a per-install database and live geology API calls. The render and automatic next-day rollover still need testing on TRMNL.

## Open decisions

1. Read the integrated journeys at device scale. The review catalogue has 77 captions across 65 ages. Each story can carry a modern evidence site and plate ID separately from the region the event affected. A location-based selector is a later design decision. The four longest sequences now reach 540 million years with at most two location captions between older science stories. Extending an itinerary beyond 540 requires both dated coverage and a checked reconstruction for the added stops.
2. Choose the age, place name, globe, trail, and caption layout at device scale. The initial concepts repeat latitude and age in several places.
3. Select reference cities and verify more neighbour pairings, including locations close to plate boundaries.
4. Review the [closing captions](journey-endings.md) on the device. Playback after the final screen remains open. Verify future map assets separately from future pin coordinates.
