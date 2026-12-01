# Findings

Study of lmgame-Bench (arXiv 2505.15146v2, Section 3.2, Table 3): does the per-game fit on 5 benchmark category ranks predict a model it was not fitted on?

## Primary result

Label: actual local execution, checked by separately implemented local validation and a clean rerun.

Under leave-one-model-out over 40 cells (8 held-out models by 5 games: Tetris, Ace Attorney, Super Mario Bros, 2048, Candy Crush), the Table 3 design (offset plus 5 non-negative category weights) had a higher held-out rank error than the control, not a lower one. The mean paired difference d (fitted error minus control error, 5 games averaged per model, then averaged over 8 models) was 0.161 rank on a 1 to 8 scale, 95% bootstrap interval 0.040 to 0.282 (10000 resamples over the 8 models, seed 0).

The sealed protocol fixed the decision rule before the run. The interval lies inside the equivalence margin of minus 0.5 to 0.5, so the decision is a tie. The "useful" target (upper bound below minus 0.5) is missed. 6 of 8 models have d with the same sign as the mean.

Reading: on these released files, the 5 per-game weights add no held-out accuracy over an unweighted average of the same 5 category ranks. The in-sample r in Table 3 is then consistent with general model strength rather than a game-specific blend. This test differs in setup from the paper's, which scores the fit on the same 8 models it was fitted on and does not claim out-of-sample prediction.

## Control beside it

Control: offset plus the unweighted mean of the 5 category ranks, fitted by the same NNLS on the same 7 models and the same 36 benchmark-row combinations.

- Mean absolute held-out rank error over 40 cells: fitted 1.853, control 1.692.
- The fitted model had the lower error in 13 of 40 cells.

## Per game (8 cells each)

Mean d: Tetris 0.188, Ace Attorney minus 0.172, Super Mario Bros 0.190, 2048 0.299, Candy Crush 0.297. Ace Attorney is the only game of the 5 where the fitted weights did better on average.

## Development slice

Sokoban was used to size the study before the seal and is excluded from the primary result. There d was 0.40 rank (95% interval 0.26 to 0.56, 8 models), which projected an interval half-width of 0.16 at 8 models, under the 0.5 margin.

## What failed

- Baseline check against the released degree 2 outputs (GamingAgent commit 996d848, eval/perf/polynomial_model.json): 12 of 24 values within 0.05, against a pass threshold of 20. All 8 values for Super Mario Bros and 2048 match; 0 of 4 match for Ace Attorney and Candy Crush.
- Table 3 check passed on 4 of 6 games. Misses: Ace Attorney r 0.772 against 0.853 reported; 2048 r 0.712 against 0.248 reported.
- Because of these misses, the study is framed against our recomputed fit on the released files, not the paper's exact numbers. Both arms use the same inputs, so input drift affects both.

## Checks that passed

- Separately implemented local validation recomputed every cell, mean d 0.1605655764550831 and the interval, decision tie, and rejected 6 of 6 planted corruptions.
- A clean rerun from the sealed files matched byte for byte, 0 differences at 1e-9.
- The validator found that the per-model list in the output is not in release model order (two adjacent entries are swapped). The bootstrap interval depends on that order: in release order it is 0.037 to 0.283. The decision is a tie under both orders.

## Limits

- 8 models are the only independent units, so the bootstrap interval is coarse. A different set of models could move it.
- Game ranks are rebuilt from per-run scores in the released model_perf_rank.json; the paper's own rank column is not released, and the file holds models added after the paper.
- Ranks are treated as interval values, and averaged tie ranks are truncated to integers as in the release.
- Covers only the Table 3 category set, degree 1 fits, and the 8 models and 5 cohort games. It does not cover other category sets in Table 11, degree 2 fits, new models or new game runs.
- No game was rerun and no model API was called.
- Novelty of the held-out check against later work was not searched.

## Unrun

- In-sample r of the control predictor on the cohort games (a secondary measure in PROTOCOL.md): not computed.
- Novelty search of later work (quick depth).
- Candidate ideas 2 and 3 in IDEAS.md.
