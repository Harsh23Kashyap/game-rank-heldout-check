"""Discriminating-power check on the development slice (Sokoban only). Writes results/power-dev.json once."""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
import fitlib as F  # noqa: E402

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MARGIN = 0.5
COHORT_GAMES = 5


def main():
    perf, other = F.load_json("model_perf_rank.json"), F.load_json("other_task_rank.json")
    rows = F.paired_cells(perf, other, ["sokoban"])
    mean, lo, hi, per_model = F.cluster_bootstrap(rows)
    sd = float(np.std(per_model, ddof=1))
    # Cohort averages 5 games per model; assume no between-game correlation reduction (conservative: same sd).
    half_width = 1.96 * sd / np.sqrt(len(per_model))
    out = {"dev_slice": "sokoban", "rows": rows, "mean_d": mean, "ci": [lo, hi], "sd_per_model": sd,
           "projected_half_width_8_models": float(half_width), "margin": MARGIN,
           "resolves_margin": bool(half_width < MARGIN), "cohort_games": COHORT_GAMES}
    with open(os.path.join(PKG, "results", "power-dev.json"), "x") as f:
        json.dump(out, f, indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != "rows"}, indent=1))


if __name__ == "__main__":
    main()
