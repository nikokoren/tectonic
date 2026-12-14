# Caption fit and editorial review, TRMNL v18

On December 14, 2026, the private editor saved the shared template from commit 0543e17. Its 99,794 bytes fit below the 100 KB limit. The earlier uncompressed version f85de7c rendered in preview but exceeded the limit on save. The compact template stores repeated city names once and omits repeated titles. The rendered strings in units.tsv and future.tsv were byte-for-byte unchanged after compaction.

## Editorial scope

The bank contains 219 written past entries, 140 written future entries and 115 generated map comparisons. This pass revised the narration of 95 past and 97 future entries and edited the shared comparison patterns, current-day copy and selected local phrases. US spelling applies to the displayed text in both unit systems. Legacy lookup keys and user-supplied names keep their original spelling. This was an editorial review. A new source-by-source scientific audit remains separate.

## Measurements

The test used the TRMNL editor's default font and regular text scale, OG 1-bit and X 16-gray previews. In an unsaved copy of f85de7c, it loaded the real atlas and used Munich’s two complete paths. It replaced interior local overrides with plain positions, then selected three visits per age including the turning points. Each visit ran in metric and imperial, giving 948 cases for each layout and title-bar state. Duplicates between measurement systems were counted.

The test waited for fonts, populated the seven text fields including the longer forward direction label and the map note, then called the normal type fitting function with globe painting disabled. The native title bar was hidden and shown in turn. Checks covered copy height against panel height, horizontal overflow, and vertically clipped text fields with a one-pixel tolerance. All four frames were freshly rendered after each orientation change. The small OG quadrant intentionally omits the headline at its compact breakpoint.

| Preview | Full | Half vertical | Half horizontal | Quadrant |
| --- | ---: | ---: | ---: | ---: |
| OG landscape | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| OG portrait | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| X landscape | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| X portrait | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

Counts are detected overflows with the title bar off and on, respectively. All 30,336 combinations passed. The tightest OG landscape quadrant used all 185 available panel pixels with the title bar. The full OG landscape preview stepped down from its preferred body size for 13 cases without the bar and 212 with it. No caption was shortened to meet a fixed character limit.

The audit covers browser geometry for the base bank. Physical e-ink rendering, map labels, arbitrary location names, unusual local endpoints and future changes to framework typography are outside its scope. The final template was reloaded and matched the GitHub blob. Its normal daily view rendered in all four X landscape previews.
