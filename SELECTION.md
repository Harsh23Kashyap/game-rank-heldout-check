# Paper selection

Checked: 2026-12-01. Speed-first rule: shortlist 2, take the first that passes; if neither passes, look at up to 2 more. Four were looked at, in this order. Feasibility gate: Eric Xing is an author with a verified affiliation, open access, pip or npm code with a license, public data, and a primary experiment that fits a CPU-only Apple laptop in under about 15 minutes per run.

## Candidate 1: Learning Discrete Concepts in Latent Hierarchical Models
- Venue and year: NeurIPS 2024 (arXiv comment); arXiv 2406.00519v2.
- Authors: Lingjing Kong, Guangyi Chen, Biwei Huang, Eric P. Xing (4 of 6), Yuejie Chi, Kun Zhang.
- Open access: https://arxiv.org/abs/2406.00519v2
- Code: the appendix links https://github.com/Lingjing-Kong/sparsity_diffusion_editing.git . A shallow clone on 2026-12-01 returned an empty repository (no commits, no LICENSE).
- Data: synthetic (Dirichlet-parameterised hierarchical models, Gaussian-mixture observations) plus Stable Diffusion v1.4 experiments run on 2 L40 GPUs.
- Gate: authorship pass; access pass; artifact FAIL (no code released); data pass for synthetic part; compute pass for synthetic part only; scale pass. Result: fails on artifact.
- Substance (not scored further because the gate failed).

## Candidate 2: How Does Controllability Emerge In Language Models During Pretraining?
- arXiv 2508.01892v1 (2025), no venue listed on arXiv.
- Authors: Jianshu She, Xinyue Li, Eric Xing (3 of 5), Zhengzhong Liu, Qirong Ho.
- Open access: https://arxiv.org/abs/2508.01892v1
- Code: no repository link found in the LaTeX source.
- Data and compute: fine-tunes each pretraining checkpoint of the 7B LLM360 CrystalCoder model and scores outputs with ChatGPT.
- Gate: authorship pass; access pass; artifact FAIL; compute FAIL (7B checkpoint series plus fine-tuning; paid ChatGPT judging). Result: fails.

## Candidate 3: lmgame-Bench: How Good are LLMs at Playing Games?
- arXiv 2505.15146v2 (2025); the LaTeX source uses the NeurIPS 2025 template; the screening list records ICLR, not verified here.
- Authors: Lanxiang Hu, Mingjia Huo, Yuxuan Zhang, Haoyang Yu, Eric P. Xing (5 of 9, affiliation 2 = MBZUAI in the author block), Ion Stoica, Tajana Rosing, Haojian Jin, Hao Zhang. Other affiliations: UC San Diego, UC Berkeley.
- Open access: https://arxiv.org/abs/2505.15146v2
- Code: https://github.com/lmgame-org/GamingAgent , commit 996d848ae5e3bf68433d663f38ef4da5bdfe5332 (2025-09-11), LICENSE read: MIT License, Copyright (c) 2025 LM Games. Python, pip requirements.txt.
- Data: released evaluation outputs in the repo under eval/perf/ (game_perf.json, model_perf_rank.json, other_task_rank.json, polynomial_model.json), MIT with the repo. Benchmark scores come from public leaderboards cited in the paper.
- Gate: authorship pass; access pass; artifact pass; data pass; compute pass only for the analysis of released outputs (the game runs themselves call paid model APIs and are out of scope); scale pass (8 models by 5 categories, the same scale as the paper). Result: PASS as a released-output replay.
- Target result: Section 3.2 linear modeling, Table 3 (non-negative linear fit of each game's model ranking on ranks in language, physics, visual, math and coding, with Pearson r and mean-normalised residual error), plus the Spearman correlations in Figure 3a. Estimated cost: seconds per run on CPU with numpy, scipy and scikit-learn.
- Substance scores: scientific value 18/30 (the analysis behind "each game probes a unique blend of capabilities"); centrality 15/25 (a supporting analysis, not the benchmark itself); headroom 16/20 (8 models, 5 predictors, a fit with about as many weights as data points, and a paper that already shows unexplained detail such as offset equal to r for two games); scale invariance 13/15 (same scale as the paper); application and fit 8/10 (evaluation methodology, close to Harsh's software background). Total 70/100.

## Candidate 4: Data Mixing Optimization for Supervised Fine-Tuning of Large Language Models
- arXiv 2508.11953v1 (2025). Authors: Yuan Li, Zhengzhong Liu, Eric Xing (3 of 3).
- Not checked further: candidate 3 passed first.

## Chosen paper
Chosen paper: lmgame-Bench: How Good are LLMs at Playing Games? (arXiv 2505.15146v2). It is the first of the four that passes the gate, and its target result (Table 3 and Figure 3a) can be recomputed from MIT-licensed released outputs on a CPU in seconds. Its limit: this replays the analysis of released game scores; it does not rerun any game.
