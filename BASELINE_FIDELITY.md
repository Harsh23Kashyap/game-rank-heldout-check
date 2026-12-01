# Baseline fidelity

Written 2026-12-01 before the baseline ran. Evidence label for the baseline: released-output replay.

## Reported

1. Table 3 (arXiv 2505.15146v2, p9): degree 1 non-negative fit of each game's ranking of 8 models on ranks in language, physics, visual, math and coding. Pearson r and residual error (RE) per game:
   Sokoban r 0.930, RE 0.4758; Tetris r 0.825, RE 0.814; Ace Attorney r 0.853, RE 0.800; Super Mario Bros r 0.295, RE 1.377; 2048 r 0.248, RE 1.467; Candy Crush r 0.864, RE 0.730.
2. Released outputs in the repository (GamingAgent commit 996d848, eval/perf/polynomial_model.json): degree 2 fits for 6 games by 4 category sets, 24 values of avg_residual_error. For example 2048 with knowledge, puzzle, visual, math, coding: 0.5787; Sokoban with language, physics, visual, math, coding: 0.2212.
3. The ordering the paper reads from Table 3: Sokoban has the highest r of the 6 games; Super Mario Bros and 2048 have the two lowest.

## Ours

- Inputs: the released eval/perf/model_perf_rank.json (game scores, harness on) and eval/perf/other_task_rank.json (benchmark ranks), unchanged, from the shared cache copy of commit 996d848.
- Fit code: a separate reimplementation in src/fitlib.py of run_polynomial_analysis_notebook (same rank rule, same batch construction, scale 8, lr 5e-3, 1000 epochs, clip at 0). Differences: a fixed seed for the batch shuffle (the release has none); no sklearn (polynomial columns built in the same order); the model name "claude-3-7-sonnet-20250219 (thinking)" is read from the key "claude-3-7-sonnet-20250219", the only Claude 3.7 key in the file.
- The paper's own game ranks came from a DataFrame column (avg_score_from_rank) that is not released, so our game ranks are rebuilt from the per-run scores in model_perf_rank.json. This file may have been updated after the paper (it contains models added later), which can move ranks.
- A second fit by closed-form NNLS (scipy.optimize.nnls) on the stacked batches, which is the objective Appendix D.4 states.
- No game is rerun and no model API is called.

## Tolerance

Stated before running:
- Released-output check (item 2): our degree 2 GD RE within 0.05 absolute of each of the 24 released values. Pass if at least 20 of 24 match.
- Table 3 check (item 1): degree 1 r within 0.05 and RE within 0.10 of the reported value, per game. Pass if at least 4 of 6 games match on both.
- Ordering check (item 3): Sokoban top r and {Super Mario Bros, 2048} the bottom two r, in our GD fit.
- If a check fails, the decision is recorded here and the study is framed against our recomputed numbers, not the paper's.

## Verdict

Run 2026-12-01, two attempts, both kept: results/baseline/ (averaged tie ranks) and results/baseline-intcast/ (tie ranks truncated with astype(int), as the release does). Logs: results/baseline/baseline.log, results/baseline-intcast.log.

- Table 3 check: PASS, 4 of 6 games within tolerance in both attempts (Sokoban, Tetris, Super Mario Bros, Candy Crush). Misses: Ace Attorney r 0.772 versus 0.853; 2048 r 0.712 versus 0.248 and RE 1.006 versus 1.467.
- Ordering check: PASS. Our r order, low to high: Super Mario Bros, 2048, Ace Attorney, Tetris, Candy Crush, Sokoban.
- Released-output check: FAIL, 12 of 24 within 0.05 in both attempts (threshold 20). All 8 values for Super Mario Bros and 2048 match; 1 to 3 of 4 match for Sokoban and Tetris; 0 of 4 match for Ace Attorney and Candy Crush. The released Candy Crush value is 1.4078 for all 4 category sets, which a converged fit on different predictors is unlikely to give.
- Closed-form NNLS and gradient descent agree on r to 3 decimals in all 6 games.
- Decision: the games that match exactly use inputs we read the same way; the misses cluster in games whose scores in model_perf_rank.json appear to differ from the ones used for polynomial_model.json (the file holds 16 models, more than the 13 in Table 1). We cannot recover the paper's exact inputs, so the study is framed against our recomputed fit on the released files, with the tie truncation the release uses. The extension compares two predictors on the same inputs, so this drift affects both arms.
