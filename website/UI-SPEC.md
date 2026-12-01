# UI spec: held-out check of the lmgame-Bench Table 3 fit

## Audience and job

A reader who knows the paper (Eric Xing's group, or a reviewer of game benchmarks) opens one page and should leave knowing three things: what Table 3 claims, what we got when each model was held out in turn, and how to inspect any one held-out cell. The job of the page is to let them pick a game and a held-out model, see where each predictor placed it on the 1 to 8 standings, and export that cell with provenance.

## Direction

- Product: a reading copy of one paper result and our held-out test of it, for researchers who rank models with games.
- Character: exact, unhurried, a little sporting.
- World: a tournament standings card filled in by a scorer with a red pencil. The research object is a standings table: 8 models ranked 1 to 8 per game, and a fit that tries to predict those standings from benchmark standings.
- Signature: the rank rail. For one game and one held-out model, a vertical rail with 8 ruled slots. The true rank is a filled scorer-red peg; the fitted prediction is an outlined peg and the control prediction a grey peg, each placed at its fractional rank, with a span drawn from each prediction back to the true rank so the miss reads as a length.
- Restraint: the red appears on the true-rank peg, the one primary button and the active choice in the pickers. Nothing else carries it.

## Type pairing

- Headings and labels: American Typewriter (system on macOS), fallback Courier New, then serif. It reads as a filled-in scoresheet; used at weight 400 only, sentence case.
- Text: Iowan Old Style, fallback Palatino, Georgia, serif. Body 1.0625rem, line height 1.55, measure capped at 68ch.
- Ranks and figures: Menlo, fallback ui-monospace, with tabular figures.
- Scale: 0.875, 1, 1.25, 1.6, 2.1 rem.

## Palette with contrast

Every pair is in palette.json and checked by `python3 -m prt contrast` (all 16 pairs pass).

- Light: paper #f6f4ee, card #fdfcf8, ink #22201c (14.79 on paper), muted #5a554c (6.73), scorer red #6f0f1c (10.84), control grey #6b675f (5.48 on card, ui), rail line #8a847a (3.61, ui).
- Dark: slate #1c1b19, card #252421, ink #ece8df (14.08), muted #b5afa3 (7.89), red #e8919b (7.34), control grey #a39d91 (5.76, ui), rail line #8d877c (4.35, ui).
- Accent #6f0f1c claimed in the design registry (CIEDE2000 at least 15 from the named entries).

## Spacing

4px base, steps 8, 16, 24, 32, 48. Card padding 24. Section top margin 48, heading bottom margin 8. One radius, 4px, on cards and controls; pegs are circles.

## Layout archetype

Standings card split. First screen: left column holds the question, the paper's result, our finding with its denominator and the control result; right column holds one saved cell (Tetris, held-out model chosen by the default picker) drawn as the rank rail, with the Export button as the one action. Below: "The paper (in-sample fit on 8 models)" beside "Our study (leave-one-model-out on the same 8 models)", each under a heading that names its setting. Then the cell bench (one application view), the one measured chart, and closed disclosures for reproduction, methods and limits, evidence, and sources and licenses. Everything stacks into one column below 56rem and at 200% and 250% text.

## Control states

- Pickers are radio groups styled as segmented rows (game) and a select (held-out model). Default, hover (card surface step), focus (3px outline in ink), checked (red text and a red underline 2px), disabled not used.
- Compare picker: "fitted against control" (default) or "this model in another game".
- Buttons: Export (primary, red fill), Retry (secondary, outlined), Step through games (secondary).
- Loading: status line with aria-busy. Error: explained message and Retry.

## Signature visualisation

Inline SVG, drawn from data.json rows only. Rail height scales with the root font size through the viewBox; slot labels 1 to 8 in Menlo. Pegs carry text labels beside them ("true 6", "fitted 5.87", "control 6.33") so colour is never the only cue. An aria-label on the SVG states the same three values and which predictor was closer.

## Measured chart

One chart: mean held-out difference d per game (fitted error minus control error), 5 horizontal bars from a zero line, with the equivalence band of minus 0.5 to 0.5 shaded as a neutral step. Values are the C5 claim values. Bars are ink; no bar is red, because none of them is the true rank.

## Motion

One user-started step-through that walks the selected model through the 5 games, 1.2 s per step, finite (5 steps), pausable, paused when the tab is hidden. Under reduced motion the Step button is hidden and the bench shows the last state directly. No load animation.

## Copy tone

Plain declaratives with denominators. Headings name the setting: in-sample versus held-out. The differing result sits in the study section, framed as a difference in setup, never as a headline. Every number on the page comes from claims.json display values; cell values in the bench come from results/extension/extension.json through the checked projection.

## References used

1. Table 3 of lmgame-Bench (arXiv 2505.15146v2): the standings framing, the 8 models and the 5 categories; decided that the rail runs 1 to 8.
2. Printed chess and tennis tournament crosstables: decided the ruled slots, the typewriter label face and the single red pencil colour.
3. Edward Tufte, The Visual Display of Quantitative Information, on data-ink: decided that the miss is a drawn span, not a shaded area, and that the chart has no gridlines beyond the zero line and the margin band.
4. Unslop signs list by Damir Sokolovsky (CC BY 4.0): decided sentence-case labels, one accent use per screen, no glows or gradients.
5. WCAG 2.2 contrast and target size: decided the 44px controls and the text labels on every peg.
