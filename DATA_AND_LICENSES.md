# Data and licenses

| Item | Source | Version | License | How used |
|---|---|---|---|---|
| eval/perf/model_perf_rank.json | https://github.com/lmgame-org/GamingAgent | commit 996d848ae5e3bf68433d663f38ef4da5bdfe5332 | MIT, Copyright (c) 2025 LM Games | read as input; not copied into this package; sha256 in environment/inputs.sha256 |
| eval/perf/other_task_rank.json | as above | as above | as above | read as input; not copied |
| eval/perf/polynomial_model.json | as above | as above | as above | baseline check of degree 2 outputs |
| lmgame-Bench paper | https://arxiv.org/abs/2505.15146v2 | arXiv v2 | arXiv non-exclusive distribution license | method and reported numbers; the PDF is not redistributed |
| Our code (src, scripts, tests, validate, website) | this package | 2026-12-01 | MIT (LICENSE) | all analysis and the site |
| Derived results (results/, website/public/data.json) | computed here from the files above | 2026-12-01 | MIT, with the GamingAgent notice kept | published with the source |

Python dependencies (numpy, scipy, pytest) are pinned in environment/uv.lock under their own BSD and MIT licenses. Site build tools are listed in THIRD_PARTY_NOTICES.md.
