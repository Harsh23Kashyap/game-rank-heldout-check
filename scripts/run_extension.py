"""Sealed extension runner: leave-one-model-out, fitted Table 3 model versus mean-category-rank control, on the evaluation cohort."""
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))
import fitlib as F  # noqa: E402
from prt import integrity  # noqa: E402

COHORT = ["tetris", "ace_attorney", "super_mario_bros", "twenty_forty_eight", "candy_crush"]
MARGIN = 0.5
OUT = os.path.join(PKG, "results", "extension")


def main(pkg=PKG, out_dir=OUT):
    if not os.path.exists(os.path.join(pkg, "results", "freeze.json")):
        sys.exit("refusing to run: no seal at results/freeze.json")
    changed = integrity.check_seal(pkg)
    if changed:
        sys.exit("refusing to run: sealed files changed: " + ", ".join(changed))
    if os.path.exists(os.path.join(out_dir, "extension.json")):
        sys.exit("refusing to run: results/extension/extension.json exists")
    progress = os.path.join(out_dir, "progress.jsonl")
    os.makedirs(out_dir, exist_ok=True)
    integrity.append_progress(progress, {"t": time.time(), "event": "start", "cohort": COHORT})
    perf, other = F.load_json("model_perf_rank.json"), F.load_json("other_task_rank.json")
    rows = F.paired_cells(perf, other, COHORT)
    mean, lo, hi, per_model = F.cluster_bootstrap(rows)
    per_game = {g: float(sum(r["d"] for r in rows if r["game"] == g) / 8) for g in COHORT}
    result = {"cohort": COHORT, "n_cells": len(rows), "n_models": len(per_model), "margin": MARGIN,
              "mean_d": mean, "ci95": [lo, hi], "per_model_d": per_model, "per_game_d": per_game,
              "decision": F.decide(mean, lo, hi, MARGIN), "rows": rows}
    same_sign = sum(1 for d in per_model if d * mean > 0)
    result["models_same_sign_as_mean"] = same_sign
    if result["decision"] in ("useful", "failure") and same_sign < 6:
        result["decision"] = "inconclusive"
    with integrity.open_new(os.path.join(out_dir, "extension.json")) as f:
        json.dump(result, f, indent=1)
    integrity.append_progress(progress, {"t": time.time(), "event": "done", "decision": result["decision"]})
    print(json.dumps({k: v for k, v in result.items() if k != "rows"}, indent=1))


if __name__ == "__main__":
    main()
