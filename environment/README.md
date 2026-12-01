# Environment

Fresh machine setup:

1. Install uv (https://docs.astral.sh/uv/).
2. Get the inputs: `git clone https://github.com/lmgame-org/GamingAgent && git -C GamingAgent checkout 996d848ae5e3bf68433d663f38ef4da5bdfe5332`, then point `LMGAME_REPO` at the clone (default: the shared cache path cache/repos/GamingAgent-996d848 three levels above src/).
3. Check inputs: `cd GamingAgent && shasum -a 256 -c <package>/environment/inputs.sha256`.
4. `cd environment && uv sync` (uses uv.lock).
5. Tests: `environment/.venv/bin/python -m pytest tests`.
6. Baseline: `environment/.venv/bin/python scripts/baseline.py` and `... scripts/baseline.py --int-cast`. Each refuses to run if its output folder exists.
