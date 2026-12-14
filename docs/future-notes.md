# Reading the future stories

The map shows one projection. The stories also explore other published scenarios. Their coastlines can differ from what appears on screen. Each caption stands alone on either leg of continuous mode. Examples of possible fossils illustrate the time available for preservation. They do not predict a find at the pin.

## Geological alternatives

The Somalaya thought experiment in the American Journal of Science tests how collisions could build mountains. The 45 Myr Madagascar example uses a different branch of the experiment from the 90, 170 and 200 Myr Somalia and India examples. The latter follow a first contact near Gujarat around 88 Myr, progressive closure and the resulting mountain belt. See pages around figures 17 through 19 in [the paper](https://ajsonline.org/article/65821.pdf).

The tide examples at 50, 100, 150 and 250 Myr use [an ocean simulation for Aurica](https://research.bangor.ac.uk/files/20286424/Green_et_al_Future_Tides_R2.pdf). Ocean widths can amplify tides when the water moves in step with the forcing. The 250 Myr heat example is a separate climate experiment. These alternatives do not modify the atlas.

## Numerical checks

| Future Myr | Basis | Approximate result |
| --- | --- | --- |
| 10 | 10 million years divided by a central estimate of 17,000 years between magnitude 8 eruptions worldwide | 588 events. The published interval range of 5,200 to 48,000 years would give roughly 200 to 1,900. |
| 20 | One kilometre impactor every 700,000 years | 29 impacts worldwide |
| 30 | 2.5 cm per year across the ridge | 750 km |
| 70 | Two Milky Way supernovas per century | 1.4 million |
| 75 | One ten-kilometre impactor per 100 million years, Poisson model | 52.8% chance of one or more |
| 105 | Tidal component of 2.3 milliseconds per century, held constant | 40.25 extra minutes per day, close to the modern Earth to Mars difference |
| 110 | Lunar retreat of 3.8 cm per year, round trip | 8,360 km or 0.028 light seconds |
| 120 | Uranium-235 half-life of 704 million years | 1 − 2^(−120/704) ≈ 11.1% decayed |
| 135 | Two great circles from the same point, bearings 1° apart, each 6,000 km long | 2R asin(sin(6000/R) sin(0.5°)) ≈ 90 km for R = 6,371 km |
| 160 | Large Magellanic Cloud at about 160,000 light years | 1,000 one-way crossings at fixed distance |
| 165 | Neptune year of about 165 Earth years | One million orbits |
| 215 | One 140 metre impactor every 20,000 years | 10,750 impacts worldwide |
| 225 | Rough solar brightening of 1% per 100 million years | Around 2% |

Measurement and rate uncertainties grow with the extrapolation. Source keys in [the caption file](rotation.txt) identify background references. The Mars comparison also uses [NASA’s Martian day length](https://science.nasa.gov/mars/facts/). Five million years separate frames. A story may explain what could have happened anywhere within the intervening span.

## Selection and review

The [future review table](future.tsv) lists all 150 base captions in metric and imperial units. It uses Munich coordinates with local overrides removed to show exactly three visits per age. Regenerate it with `node trials/future.mjs > docs/future.tsv` after rebuilding the rotation. The full units audit also includes local events.

One-way Future follows the first outbound continuous visit at each interior stop. An eligible local event wins on that first visit. The one-way endpoint still explains why travel ends. Future dates use a separate mixing step before the shuffle so that neighbouring ages do not tend to promote the same slot. Upgrading from v16 changes the order of some future visits. No visit history is stored.
