# Working prototypes

Download an HTML file and open it in a browser. Each prototype includes its own data. Keep the downloaded reviewer in one place if you want to retain its local votes and notes. Use **Download feedback** to save those decisions.

| Prototype | What to try |
| --- | --- |
| [Coordinate globe](coordinate-globe.html) | Enter coordinates, move through nine stops from today to 40 million years ago, and toggle the trail. Reston and Portland are provided as shortcuts. |
| [Science story review](science-story-review.html) | Read and mark the 25 curated stories. The same text with sources is [readable directly on GitHub](../docs/science-stories.md). |
| [Journey caption review](journey-review.html) | Compare eight journeys and inspect why a line was chosen. The reviewer opens on week three in Reston. |
| [Narrator source](narrator.js) | Reusable deterministic selector for the earlier 163-passage generic narrator. Its expected input is documented at the top of the file. |

## Globe design studies

The original working title appears on the artwork. The 25-million-year screens use the same layout for two user-selected sites. The Munich study explores four different ages. These are brainstorming snapshots.

![Reston at 25 million years ago](previews/reston.png)

![Portland at 25 million years ago](previews/portland.png)

[Munich design sheet](previews/munich.png)

## Credits

The coordinate demo uses Kocsis and Scotese’s PALEOMAP coastlines, the matching plate model, and relief derived from Scotese and Wright. Original source links appear in the [model notes](../docs/model-notes.md). The design includes D3 geographic routines and subsets of Barlow, Barlow Condensed and Spectral. Their notices are in [notices](notices).
