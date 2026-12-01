# Protocol: does the Table 3 fit predict a model it has not seen?

## Status at registration

UNRUN; locally frozen on 2026-12-01 by `python3 -m prt seal`. Only the development slice (Sokoban) has been looked at with the extension method; see results/exposure-ledger.md.

## Question

In lmgame-Bench (arXiv 2505.15146v2, Table 3), do the per-game non-negative weights on 5 benchmark category ranks predict a held-out model's game rank better than an unweighted average of the same category ranks?

## Hypothesis

With 6 non-negative parameters fitted to 8 models, the in-sample r of Table 3 mostly reflects general model strength. Prediction: under leave-one-model-out, the fitted model's absolute rank error is not lower than the control's by more than 0.5 rank (outcome tie or failure). Mechanism check: on the development slice, the fitted model had a mean paired error 0.40 rank higher than the control (95% interval 0.26 to 0.56, 8 models), which is what overfitting predicts.

## Data

Released files from GamingAgent commit 996d848 (MIT): eval/perf/model_perf_rank.json (game scores, harness on) and eval/perf/other_task_rank.json (ranks on 11 benchmarks in language, physics, visual, math, coding for the 8 Table 3 models). Hashes in environment/inputs.sha256. Game ranks: mean score per model, rank 1 = best, averaged ties truncated to integers as in the release.

## Evaluation cohort

Rule fixed now: the 5 games tetris, ace_attorney, super_mario_bros, twenty_forty_eight, candy_crush, each with all 8 models held out once: 40 (game, model) cells. Sokoban is the development slice and is excluded. This is every game left after the development slice; no smaller cohort clears the precision floor with margin to spare, since the development projection already uses all 8 models as clusters.

## Methods

For each cohort game and each of the 8 models: fit on the other 7 models, predict the held-out model, and average the prediction over the 36 benchmark-row combinations. Fitted model: the Table 3 design (offset plus 5 non-negative category weights, ranks divided by 8), solved by closed-form NNLS on the stacked combinations; the baseline showed NNLS and the released gradient descent agree to 3 decimals of r in 6 of 6 games. Code: src/fitlib.py, scripts/run_extension.py.

## Control

Strongest equally informed control: NNLS on an offset plus one feature, the unweighted mean of the 5 category ranks, fitted by the same leave-one-model-out loop on the same 7 models and the same 36 combinations. It has the same inputs and 2 parameters instead of 6.

## Primary endpoint

Mean over the 8 held-out models of d, where d per cell = |fitted prediction minus game rank| minus |control prediction minus game rank|, averaged over the 5 games per model. Numerical target for "useful": the 95% interval upper bound below minus 0.5 rank.

## Analysis plan

- Independent unit: the held-out model (8 clusters); the 5 games per model are averaged first because the same model's benchmark ranks enter every game.
- Interval: percentile bootstrap over the 8 models, 10000 resamples, seed 0.
- Equivalence margin for a tie: 0.5 rank on a 1 to 8 scale.
- Decisions: upper bound below minus 0.5 is useful; lower bound above 0.5 is failure; interval inside minus 0.5 to 0.5 is a tie; anything else is inconclusive.
- Minimum detectable effect: the development slice gave a between-model sd of 0.233 for d, so the projected interval half-width with 8 models is 1.96 times 0.233 over the square root of 8, about 0.16, below the 0.5 margin. With 8 clusters the bootstrap interval is itself coarse; this is stated next to any result.
- Discordant-pair floor: a useful or failure decision also needs at least 6 of 8 models with d of the same sign as the mean; otherwise report inconclusive.
- Seeds: bootstrap seed 0. NNLS is deterministic.

## Secondary measures

Per-game mean d (8 cells each); in-sample r of both predictors on the cohort games (computed by the baseline for the fitted model).

## Costs

CPU seconds on a laptop; no API, no GPU, no download beyond the cached repository.

## Rerun tolerance

A clean rerun from the sealed files must reproduce mean d and both interval bounds to 1e-9 and the same decision.

## Failure handling

If the runner refuses (seal changed, output exists) or crashes, the attempt and its log are kept, a correction goes in AMENDMENT-1.md, and the rerun writes to a new directory. Inputs that fail the hash check stop the run.

## Validation scope

Covers: the 8 models and 5 cohort games in the released files, the Table 3 category set. Does not cover: the paper's unreleased game-rank inputs (the baseline missed Ace Attorney and 2048 on Table 3 and 12 of 24 released degree 2 values), other category sets in Table 11, degree 2 fits, or new models and new game runs.

## Unrun

- The extension itself: `cd <workspace>/toolkit && python3 -m prt heavy -- ./environment/.venv/bin/python ./scripts/run_extension.py`
- Novelty search of later work (quick depth).
- Candidate ideas 2 and 3 in IDEAS.md.
