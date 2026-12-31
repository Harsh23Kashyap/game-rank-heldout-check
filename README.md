# Held-out check of the lmgame-Bench Table 3 fit

[Study website](https://harsh23kashyap.github.io/game-rank-heldout-check/)

This project tests one analysis in "lmgame-Bench: How Good are LLMs at Playing Games?" (arXiv 2505.15146v2, Section 3.2, Table 3). For each game the paper fits a model's game rank as an offset plus non-negative weights on 5 benchmark category ranks (language, physics, visual, math, coding) and reports the in-sample fit on 8 models.

## Question

Does that per-game fit predict a model it was not fitted on better than an unweighted average of the same 5 category ranks?

## Finding

Label: actual local execution, checked by separately implemented local validation and a clean rerun.

Held out one model at a time over 40 cells (8 models by 5 games: Tetris, Ace Attorney, Super Mario Bros, 2048, Candy Crush), the Table 3 design had a higher held-out rank error than the control. The mean paired difference (fitted error minus control error) was 0.161 rank, 95% bootstrap interval 0.040 to 0.282 (10000 resamples over the 8 models, seed 0). The interval sits inside the preregistered equivalence margin of 0.5 rank, so the sealed decision is a tie, and the "useful" target was missed. 6 of 8 models had a difference with the same sign as the mean.

Control: offset plus the unweighted mean of the 5 category ranks, fitted by the same non-negative least squares on the same 7 models. Mean absolute held-out error over 40 cells: fitted 1.853, control 1.692; the fitted model was closer in 13 of 40 cells.

The paper scores its fit in-sample and does not claim out-of-sample prediction, so this test asks a different question from the paper's.

## What was reproduced, extended and built

- Reproduced (released-output replay): Table 3 recomputed from the released GamingAgent files (commit 996d848). It matched within tolerance on 4 of 6 games; the check against the released degree 2 outputs matched 12 of 24 values, below the pass threshold of 20. See BASELINE_FIDELITY.md. The study is framed against the recomputed fit.
- Extended and measured: the leave-one-model-out test above, sealed in PROTOCOL.md before it ran.
- Application: a static site (website/) with a cell bench. Pick a game and a held-out model, compare the fitted prediction with the control or with another game, step through the cells and export a cell as JSON. tools/check_export.py accepts an export only if every value matches the published data.

## Install and run

Inputs: clone https://github.com/lmgame-org/GamingAgent at commit 996d848ae5e3bf68433d663f38ef4da5bdfe5332 and set `LMGAME_REPO` to the clone (see environment/README.md). Check it with `shasum -a 256 -c environment/inputs.sha256` from inside the clone.

```
cd environment && uv sync && cd ..
environment/.venv/bin/python -m pytest tests                      # unit tests
environment/.venv/bin/python scripts/run_extension.py             # extension (refuses to overwrite results/extension/)
environment/.venv/bin/python validate/validate_extension.py results/extension/extension.json -   # validator
cd website && npm ci && npm run build && npm run check && npm run preview
```

The validator looks for the clone at `../../cache/repos/GamingAgent-996d848` relative to this folder. The clean rerun command is recorded in results/rerun.json.

## Evidence labels

"actual local execution" (run here on released files), "released-output replay" (recomputed from files the authors published), "authored diagnostic" (our development check on Sokoban, excluded from the primary result).

## Limits

- 8 models are the only independent units, so the interval is coarse.
- Game ranks are rebuilt from the released model_perf_rank.json; the paper's own rank column is not released.
- The per-model list in the output is not in release model order (two adjacent entries are swapped). In release order the interval is 0.037 to 0.283; the decision is a tie under both orders.
- Covers degree 1 fits on the Table 3 category set, 8 models and 5 games only. No game was rerun and no model API was called.
- Novelty against later work was not searched.

## Licenses and credits

Our code is MIT (LICENSE). Inputs come from GamingAgent (MIT, Copyright (c) 2025 LM Games). See DATA_AND_LICENSES.md and THIRD_PARTY_NOTICES.md.

This is an independent study by Harsh Kashyap, written with AI assistance. It is not affiliated with or endorsed by the paper's authors or their institutions.
