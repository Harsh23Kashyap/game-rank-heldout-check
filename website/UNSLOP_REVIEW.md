# Unslop review

Review against the Unslop signs list (Damir Sokolovsky, CC BY 4.0, commit 620163e). Screenshots opened: 2 of the 3 allowed (qa/screenshots/desktop-home.png and qa/screenshots/phone-text-250.png). QA ran 5 times while fixing build and layout failures; the run after the Unslop fixes passed 40 of 40 checks. Earlier reports are kept in qa/history/.

## Direction

- Product: a reading copy of one paper result and our held-out test of it, for researchers who rank models with games.
- Character: exact, unhurried, a little sporting.
- World: a tournament standings card filled in with a red pencil.
- Signature: the rank rail, 8 ruled slots with the true rank as the one red peg.

## Signs found and fixed

- Copy: the Candy Crush bar label carried the trailing period of the claim sentence it was parsed from. The parse now stops at the last digit.
- Copy: the paper half named "Section 3.2", a number not in claims.json. Replaced with "The paper".
- Layout: at 250% text the pickers and the model select pushed the page sideways on a phone. Controls now sit in one column and each picker row wraps.
- Layout: the screen-reader status line was left as a narrow hidden box after loading. It is now hidden once the data loads.
- Layout: the footer jumped when the results rendered (layout shift 0.91 on mobile in the first QA run). The main area now reserves a full screen of height.

## Signs checked and absent

- Surfaces and colour: no gradients, glows, blobs or glass. One neutral paper ramp; the scorer red appears on the true-rank peg, the primary button and the checked picker only.
- Type: headings at weight 400 in sentence case, no tracked uppercase labels, no italics for emphasis, figures in Menlo with tabular numerals.
- Icons: none used; no emoji.
- Components: one chart with one ink series and a neutral margin band; no badges, pills or sparklines.
- Hero: no pill badge above the headline, one primary and one secondary action, the headline names this study's own question.
- Motion: no load animation; the only motion is the user-started step-through, which is hidden under reduced motion.

## Left as is

- The rail's SVG labels do not grow with the root font size at 250% text. The same values are repeated as page text in the evidence list beside each rail, so they stay readable.
