# Working prototypes

Download an HTML file and open it in a browser. Each prototype includes its own data. Keep the downloaded reviewer in one place if you want to retain its local votes and notes. Use **Download feedback** to save those decisions.

| Prototype | What to try |
| --- | --- |
| [Layout workshop](layout-workshop.html) | Move, resize and layer individual pieces. Compare Munich at two dates, switch continent names on, and export arrangements for each OG or X view. |
| [Archived X panel studies](layout-studies.html) | The baseline opens with the globe and story. Revisit the two earlier optional panel studies for Munich at 20 and 300 million years ago. Try the OG, either orientation, and all four standard views. [Revised X example](previews/atlas-x.png) · [Earlier layout studies](previews/layout-studies.png). |
| [Coordinate globe](coordinate-globe.html) | Enter coordinates, move through nine stops from today to 40 million years ago, and toggle the trail. Reston and Portland are provided as shortcuts. |
| [Your final stop](your-ending.html) | Enter any latitude and longitude and choose a direction. The preview reconstructs the supported path locally and shows its closing caption. |
| [Science story review](science-story-review.html) | Review 24 new captions and 15 rewrites, or browse all 77. Each story has its own vote and note, including alternatives at the same age. The same text with sources is [readable directly on GitHub](../docs/science-stories.md). |
| [Journey caption review](journey-review.html) | Follow the science and location captions together across eight journeys. Each dated story includes its sources. Choose **Last two stops** to review each finale beside the preceding caption. |
| [Narrator source](narrator.js) | The deterministic selector takes a route and an optional catalogue of dated stories. It selects a closing caption from the [ending guide](../docs/journey-endings.md). |

Edit the captions and source links in [the story catalogue](../docs/science-stories.md), then run `node prototypes/sync-stories.cjs` from the repository root to refresh the offline reviewers. To replace the coordinate preview’s atlas, run `python prototypes/build-ending-atlas.py PATH_TO_MODEL_DIRECTORY` with NumPy, SciPy and the PALEOMAP v19o_r1c GPML and rotation files.

## Globe design studies

The original working title appears on the artwork. The 25-million-year screens use the same layout for two user-selected sites. The Munich study explores four different ages. These are brainstorming snapshots.

![Reston at 25 million years ago](previews/reston.png)

![Portland at 25 million years ago](previews/portland.png)

[Munich design sheet](previews/munich.png)

## Credits

The coordinate demo uses Kocsis and Scotese’s PALEOMAP coastlines, the matching plate model, and relief derived from Scotese and Wright. Original source links appear in the [model notes](../docs/model-notes.md). The design includes D3 geographic routines and subsets of Barlow, Barlow Condensed and Spectral. Their notices are in [notices](notices).
