# Gap

## Demonstrated

lmgame-Bench (arXiv 2505.15146v2, Section 3.2, Table 3) fits each game's ranking of 8 models as a non-negative weighted sum of the same models' ranks in 5 benchmark categories (language, physics, visual, math, coding) plus an offset. Data: 8 models, 20 public benchmarks grouped into categories (Table 10), game scores with the harness on. Reported Pearson r between fitted and observed game ranks ranges from 0.248 (2048) to 0.930 (Sokoban). The paper reads the weights as each game probing "a unique blend of capabilities". Assumptions: ranks are treated as interval values, the 8 models are the whole sample, and the fit is scored on the same 8 models it was fitted on.

## Reproducible here

The fit runs from released outputs (GamingAgent commit 996d848, MIT): eval/perf/model_perf_rank.json and eval/perf/other_task_rank.json. Our reimplementation reproduces the Table 3 r and RE within tolerance for 4 of 6 games and the paper's ordering (Sokoban top, Super Mario Bros and 2048 bottom two). Closed-form NNLS and the released gradient descent give the same r to 3 decimals in all 6 games, so the Appendix D.4 versus code difference does not matter. See BASELINE_FIDELITY.md. No game is rerun.

## Weakness

Every r in Table 3 is in-sample. Each game has 8 data points and the model has 6 non-negative parameters (5 weights plus offset), and r is averaged over 36 combinations of benchmark rows that all share the same 8 game ranks. A fit this close to saturated can show a high r without predicting a model it has not seen. The paper does not report any held-out check, so it is unknown whether the per-game weights carry information beyond "models that rank well everywhere also rank well in games", which an unweighted average of category ranks would also capture.

## Prior work

The paper itself notes (Section 3.2) that its low-rank factorisation is not unique and that polynomial features lose interpretability because categories are not orthogonal; it does not test out-of-sample prediction. Appendix D.4 and Table 11 vary the category set but stay in-sample. We did not search later work (quick depth). Leave-one-out validation of small regressions is standard practice; the idea here is only its application to this table.

## Outcomes

- Useful: the fitted per-game weights predict a held-out model's game rank with lower error than the unweighted mean category rank, by more than the equivalence margin in PROTOCOL.md. This supports reading the weights as game-specific.
- Tie: the difference sits inside the equivalence margin. The in-sample r then reflects general model strength, not a game-specific blend.
- Failure: the fitted model predicts worse than the control. The weights overfit 8 points.
- Inconclusive: the confidence interval spans both the margin and zero.
