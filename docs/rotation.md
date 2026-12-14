# Caption rotation

Continuous mode counts visits from elapsed local days. Each interior date occurs twice per lap. A turnaround occurs once and today occurs once per available excursion. Missed calendar days still count. The location and signed date seed a permutation. A local encounter takes the first slot and the other stories follow without replacement. Repeats start after the last choice. Changing the start date, location or story bank can change the order. Held one-way endings and locations without a route keep their explanatory screens.

| Base material | Past | Future |
| --- | ---: | ---: |
| Original atlas and first supplement | 120 | 36 |
| Additional authored stories | 99 | 104 |
| Model comparisons | 105 | 10 |
| Total | 324 | 150 |

The 36 future entries include 14 undated evidence notes, each now assigned to one fixed stop. Map comparisons use five sentence patterns and sites of modern cities. They compare two points on a sphere with radius 6371 km. Dates use the bundled atlas, with no interpolation past a location’s limit. Coordinates and distances are rounded for display. Rebuild if the model or reference cities change. Some topics recur across dates.

In rotation.txt, positive ages denote millions of years ago and negative ages denote millions of years ahead. Each row has an age and reference key, headline and body separated by pipes. References are background reading by topic. The five-million-year windows can discuss events nearby in time. Future comparisons also draw on the corresponding past stories. Lunar examples assume a constant 3.8 cm per year. The 75 Myr impact example assumes independent arrivals with probability 1 − exp(−75 / 100) of at least one impact. The smaller impactors at 20 and 215 Myr use different rates. These are scale comparisons. See the future notes for assumptions.

Run from the root after editing.

```sh
node trials/rotation.mjs --write
node trials/geography.mjs --write
node trials/past-stops.mjs
node trials/continuous.mjs
node trials/units.mjs > docs/units.tsv
node atlas/check.mjs public
```

The generated data travels in the shared template. No added requests, browser storage or server state. The earlier fit report covers the older bank. The units table checks rendered strings and does not measure pixel wrapping.
