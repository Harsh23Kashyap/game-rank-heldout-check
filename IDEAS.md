# Ideas

## Candidates

1. Leave-one-model-out prediction of Table 3. Fit on 7 models, predict the held-out model's game rank, compare against the unweighted mean of category ranks. Tests whether the weights generalise. CPU seconds.
2. Weight stability under leave-one-model-out. Refit 8 times per game and report how often each category weight is zero or the largest. Tests whether the "blend" reading is stable. CPU seconds; secondary to 1 because it has no clean success criterion.
3. Benchmark-row sensitivity. Report the spread of r across the 36 benchmark-row combinations instead of only the mean. Cheap, but descriptive only.
4. Tie handling. The release truncates averaged tie ranks to integers (astype(int)) before fitting; measure how much this moves r. Narrow; folded into the baseline.

## Novelty check

Not searched (quick depth). The closest paper already met in the reading is the lmgame-Bench paper itself (arXiv 2505.15146v2), whose Section 3.2 and Appendix D.4 (Table 11) fit the same model with other category sets, all in-sample. None of the candidates above appears there.

## Chosen hypothesis

Candidate 1. Mechanism: with 6 non-negative parameters for 8 points, in-sample r rewards fitting noise; if the per-game weights encode a real game-specific capability blend, they must transfer to an unseen model better than a predictor with no game-specific weights. Prediction: the fitted model's held-out absolute rank error is not lower than the mean-category-rank control by more than the equivalence margin (a tie or failure). Outcomes are told apart by the sign and size of the paired error difference relative to the margin set in PROTOCOL.md: lower by more than the margin supports the paper's reading, within the margin is a tie, higher is a failure.
