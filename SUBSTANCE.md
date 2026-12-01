# Substance

## What an expert learns

Held out one model at a time on the released lmgame-Bench files, the 5 per-game category weights of Table 3 predict a model's game rank no better than an unweighted average of the same category ranks (difference 0.161 rank, 95% interval 0.040 to 0.282, 8 models, 40 cells: a tie inside a 0.5 rank margin).

## Strongest objection

With only 8 models, each leave-one-out fit has 7 points for 6 non-negative parameters, so a held-out test this small may be too harsh on any multi-weight model and the bootstrap interval over 8 clusters is coarse. On top of that, our game ranks come from a released score file that differs from the paper's inputs (Table 3 matched on 4 of 6 games, degree 2 outputs on 12 of 24), so the paper's own fit could behave differently. The result says the weights are not shown to be game-specific on these files, not that the paper's in-sample numbers are wrong.

## Auditor verdict

Accept. All 13 claims in claims.json trace to result files whose values match the displayed numbers (checked 2026-12-01, see AUDIT.md). The finding is a tie on 8 models and is written as one; the site and email frame it as a difference in setup from the paper's in-sample fit, not as an error in the paper. Not parked as thin: the study has a sealed protocol, an independent validator (6 of 6 planted corruptions rejected) and a byte-identical rerun.
