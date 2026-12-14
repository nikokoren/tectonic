# Caption fit on TRMNL version 13

Measured December 14, 2026 in the TRMNL editor against shared template c11d7f9. The 28 character headline and 140 character body are editorial targets, not display limits. No caption or layout changes were saved.

## Scope

The preview used the shipped atlas, both unit systems, and past, future and continuous routes through one cycle for Munich, Portland, Reston, Graz, Rome, Quito and the central Pacific. It also included the curated atlas stories and dated projections with the longer forward label where the Munich route had a matching age. Deduplicating on rendered title, body, direction, period, age, unit and map note yielded 960 cases, or 462 distinct title and body pairs. This differs from the units audit, which deduplicates before unit conversion.

An unsaved test inside the existing template waited for fonts, populated the seven text fields, ran the same preferred, large and base description choices as fit(), and measured the copy box against the panel and outer layout with 1 px tolerance. Visible font overshoot was not counted as hidden text. The globe space calculation reserved the legend, including wrapped keys. This checks layout geometry in the browser, not physical e-ink output. It does not cover every possible coordinate, custom name or alternative in later cycles.

## Results

Each cell gives the number of cases using smaller body type than preferred out of 960. The two counts are title bar off and on, respectively.

| Device and orientation | Full | Half vertical | Half horizontal | Quadrant |
| --- | ---: | ---: | ---: | ---: |
| OG landscape | 21 / 116 | 0 / 0 | 0 / 4 | 0 / 0 |
| OG portrait | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| X landscape | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 71 |
| X portrait | 0 / 0 | 0 / 0 | 22 / 84 | 0 / 0 |

Of 30,720 layout checks, 324 reduced body type. Six copy boxes exceeded the outer frame, all in the OG landscape quadrant with the title bar on. In that view 53 cases entered the inner margin, including those six. The quadrant already hides the headline there. The three affected stories each appeared in two directions.

| Title | Body characters | Map note |
| --- | ---: | --- |
| Before Pangaea, there is Gondwana | 243 | Land estimated from elevation |
| A fungus caught inside a plant | 266 | None |
| The dogleg in Hawaii’s chain of volcanoes | 266 | None |

The same 207 px text column accommodated eight body lines without a map note (up to 262 characters observed) and seven with the elevation note (up to 242 observed). The maximum observed body and headline lengths were 266 and 46. These are sample maxima, not guaranteed limits. The smallest OG portrait quadrant globe with title bar and legend was 53 px, so text fit alone does not ensure a legible map.

## Tested alternative, not applied

In the 370 by 185 px content panel only, retaining the 42 percent globe column and setting the story margin top and padding top to 2 px each and the map note margin top to zero kept all 960 cases inside the inner panel. This accommodated nine lines without a note and eight with the elevation note. Widening the text column alone needed a 36 percent globe column to avoid outer overflow and still had six inner margin incursions. Prefer the spacing change for crowded cases. Validate future captions by rendered fit rather than a fixed character cutoff.

## Version 14 verification, December 14, 2026

The spacing adjustment was applied in 2a0f29e to landscape quadrants up to 430 px wide and 200 px tall. The direction neutral captions followed in f3bf5f5. The editor reported no issues after saving version 14. The saved source was checked against the GitHub blob before saving.

The same editor sweep now covers 963 combinations per layout, 456 distinct rendered title and body pairs. In 30,816 checks, no text box exceeded the inner panel or outer frame. The OG landscape quadrant with title bar retained its 155 px globe and 12 px body text. The 266 character Hawaii example used all 185 px of available height. Font reductions were still needed in 338 cases.

| Device and orientation | Full | Half vertical | Half horizontal | Quadrant |
| --- | ---: | ---: | ---: | ---: |
| OG landscape | 19 / 124 | 0 / 0 | 0 / 8 | 0 / 0 |
| OG portrait | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| X landscape | 0 / 0 | 0 / 0 | 0 / 0 | 6 / 74 |
| X portrait | 0 / 0 | 0 / 0 | 23 / 84 | 0 / 0 |

Counts are font reductions with title bar off and on. Map legibility remains a separate concern. In OG portrait quadrant with both legend and title bar, the minimum globe diameter remained 53 px. These are native editor measurements, not physical device tests.
