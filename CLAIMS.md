# Claims

Every sentence and number intended for the site or the email. Evidence paths are relative to the package root.

## C1

Held out one model at a time, the Table 3 fit missed the true game rank by 0.161 rank more than an unweighted average of the same category ranks (95% interval 0.040 to 0.282, 8 models, 40 cells).

- Label: actual local execution
- Evidence: results/extension/extension.json#/mean_d, results/extension/extension.json#/ci95, results/extension-validation.json#/checks
- Display values: 0.161, 95%, 0.040, 0.282, 8, 40

## C2

The interval sits inside the preregistered equivalence margin of 0.5 rank, so the sealed decision is a tie; the useful target was missed.

- Label: actual local execution
- Evidence: results/extension/extension.json#/decision, PROTOCOL.md
- Display values: 0.5

## C3

6 of 8 held-out models had a difference with the same sign as the mean.

- Label: actual local execution
- Evidence: results/extension/extension.json#/models_same_sign_as_mean
- Display values: 6, 8

## C4

Mean absolute held-out rank error over 40 cells: fitted 1.853, control 1.692; the fitted model was closer in 13 of 40 cells.

- Label: actual local execution
- Evidence: results/arm-errors.json#/mean_abs_error_fitted, results/arm-errors.json#/mean_abs_error_control, results/arm-errors.json#/cells_fitted_lower_error
- Display values: 40, 1.853, 1.692, 13

## C5

Per game mean difference: Tetris 0.188, Ace Attorney minus 0.172, Super Mario Bros 0.190, 2048 0.299, Candy Crush 0.297.

- Label: actual local execution
- Evidence: results/extension/extension.json#/per_game_d
- Display values: 0.188, 0.172, 0.190, 2048, 0.299, 0.297

## C6

On the Sokoban development slice, excluded from the primary result, the difference was 0.40 rank (95% interval 0.26 to 0.56, 8 models).

- Label: authored diagnostic
- Evidence: results/power-dev.json#/mean_d, results/power-dev.json#/ci
- Display values: 0.40, 95%, 0.26, 0.56, 8

## C7

Our recomputed fit matched Table 3 within tolerance on 4 of 6 games and matched 12 of 24 released degree 2 values, below the pass threshold of 20.

- Label: released-output replay
- Evidence: results/baseline-intcast/baseline.json#/summary, BASELINE_FIDELITY.md
- Display values: 4, 6, 12, 24, 2, 20

## C8

Misses: Ace Attorney r 0.772 against 0.853 reported, and 2048 r 0.712 against 0.248 reported.

- Label: released-output replay
- Evidence: results/baseline-intcast/baseline.json#/table3
- Display values: 0.772, 0.853, 2048, 0.712, 0.248

## C9

An independent validator recomputed every cell and rejected 6 of 6 planted corruptions.

- Label: separately implemented local validation
- Evidence: results/extension-validation.json#/corruption_tests
- Display values: 6

## C10

A clean rerun from the sealed files matched with 0 differences at 1e-9.

- Label: clean rerun
- Evidence: results/rerun.json#/matched
- Display values: 0, 1e-9

## C11

The interval depends on the unlabelled order of the per-model list; in release model order it is 0.037 to 0.283, and the decision is a tie under both orders.

- Label: separately implemented local validation
- Evidence: results/extension-validation.json#/checks
- Display values: 0.037, 0.283

## C12

The test differs in setup from the paper, which scores the fit on the same 8 models it was fitted on and makes no out-of-sample claim.

- Label: released-output replay
- Evidence: SOURCES.md, GAP.md
- Display values: 8

## C13

The study covers the Table 3 category set, 5 benchmark categories, degree 1 fits, 8 models and 5 games; no game was rerun and no model API was called.

- Label: actual local execution
- Evidence: PROTOCOL.md, results/extension/extension.json#/cohort
- Display values: 3, 5, 1, 8
