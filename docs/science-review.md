# Scientific accuracy review, December 14, 2026

[All 474 displayed base captions and their references](science-review.tsv) · [Future assumptions](future-notes.md) · [Model notes](model-notes.md)

The review changed 36 of the 324 past entries and 28 of the 150 future entries relative to the private v18 template. Counts compare metric titles and bodies at the same age and visit, including edits to shared sentence patterns. Changes to local endings are separate. No map files or rotations changed.

## Reading the evidence

The index runs the actual template with Munich's complete paths, temporarily suppressing local encounters. Positive ages are millions of years before today. Negative ages are millions of years ahead. A location can have a shorter journey and different choices.

* **Published background** links the atlas or supplement source. **Topic reference** identifies the reading assigned to a story in the expanded rotation. Some links cover a broader subject than the individual claim. Some returned only abstracts, search excerpts or inaccessible pages. These are provenance labels, not independent verification grades.
* **Comparison** covers 115 computed pairs. **Atlas** covers 22 authored captions about projected city positions. The tests use the bundled coordinates, a sphere of radius 6,371 km, and the precision shown in the copy. Agreement demonstrates internal consistency. Independent plate models can place these points elsewhere.
* A city stands for the modeled point beneath its current coordinates. Its presence does not establish that the city existed, that the ground was dry, or that its modern rocks had formed. The pin and the illustrated shore can use different evidence. No claim has been made to reconstruct every user's local geology.
* Five million years separate regular stops. A fossil dates a specimen, not the beginning or end of its lineage. A future thought experiment can use a different published scenario from the map. Rates held constant over millions of years illustrate scale. Local events, held endings and user names are outside the 474-row index.

## Findings and follow-up evidence

| Question | Resolution |
| --- | --- |
| Which period contains a stop? | Compared all 108 past dates with the [ICS chart, December 2024](https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf). The 145 Ma stop lies in the Jurassic and 540 Ma in the Ediacaran. The 20 and 300 Ma displays use finer subdivisions. |
| When did Portland form? | The 54 Ma cutoff is editorial at the reviewed coordinates. [USGS dates regional eruptions to roughly 56 to 49 Ma](https://www.usgs.gov/publications/geologic-history-siletzia-a-large-igneous-province-oregon-and-washington-coast-range). The ending describes those eruptions. Do not extrapolate it to all Oregon pins. |
| Did the fossils live on this exact day? | Placed the [Wuda ashfall](https://scholarworks.boisestate.edu/geo_facpubs/605/) after the 300 Ma stop and the [Moroccan trilobites](https://pmc.ncbi.nlm.nih.gov/articles/PMC6797724/) before the 475 Ma stop. Distinguished the 520 Ma viewing date from the [Chengjiang deposits](https://pubmed.ncbi.nlm.nih.gov/32948820/). |
| What can a fossil show? | Used the [ear of Pakicetus](https://www.amnh.org/explore/news-blogs/first-whale-pakicetus/%28tag%29/5765) instead of reconstructing a hunt. Used [shallow burrows](https://pmc.ncbi.nlm.nih.gov/articles/PMC5953921/) rather than assuming [extensive oxygenation](https://doi.org/10.1111/gbi.12550). Qualified the [post-Devonian size shift](https://pubmed.ncbi.nlm.nih.gov/26564854/). |
| What can the geometry support? | Perth to Beijing at +10 million years in the future is about 6,943 km in this scenario. Rounding to 6,900 km does not justify an upper bound. Two great circles starting one degree apart diverge by about 90 km after 6,000 km. |
| How reliable are the future examples? | Tested 18 scale examples. Separated tidal braking from other changes in day length, made lead retention explicit for uranium dating and removed a fixed implication about [Saturn’s rings](https://science.nasa.gov/resource/rain-on-the-plane/). [Impact rates](https://science.nasa.gov/solar-system/asteroids/facts/) are population averages. [Tidal simulations](https://esd.copernicus.org/articles/11/291/2020/esd-11-291-2020.html) depend on assumed ocean shapes. |

## Reproduce the checks

Run from the repository root with Node. The index checks three distinct metric captions per date. Compare generated files with Git after any edit. Numerical tests check specified quantities and phrases, not the truth of every sentence. The review does not certify every source, every possible local overlay, or a new on-device layout pass.

```sh
node atlas/check.mjs public
node trials/past-stops.mjs
node trials/rotation.mjs
node trials/geography.mjs
node trials/continuous.mjs
node trials/units.mjs > docs/units.tsv
node trials/future.mjs > docs/future.tsv
node trials/science.mjs
node trials/science-index.mjs > docs/science-review.tsv
git diff --check
```
