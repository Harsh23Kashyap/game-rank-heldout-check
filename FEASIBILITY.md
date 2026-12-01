# Feasibility

Checked 2026-12-01 on an Apple laptop, CPU only.

- Tools: uv (Homebrew, /opt/homebrew/bin/uv), CPython 3.13.14 picked by uv, numpy 2.3.5, scipy 1.16.3, pytest 8.4.2. Lockfile: environment/uv.lock.
- Install commands used: `cd environment && uv lock && uv sync`.
- Pinned inputs: GamingAgent commit 996d848ae5e3bf68433d663f38ef4da5bdfe5332 (MIT), shared cache copy at cache/repos/GamingAgent-996d848/. File hashes in environment/inputs.sha256.
- Preflight: baseline replay ran in about 60 seconds of CPU per attempt (2 attempts); the development-slice check ran in under 5 seconds. The extension is 5 games by 8 held-out models by 2 predictors on 36 design matrices, seconds of CPU.
- Not used: sklearn (polynomial columns rebuilt in src/fitlib.py), the paper's game runners, any model API.
