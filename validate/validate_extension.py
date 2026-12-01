"""Separately implemented validation of results/extension/extension.json.

Built from PROTOCOL.md, the released GamingAgent files and the paper's Table 3 design.
Does not import src/ or scripts/. Recomputes game ranks, both leave-one-model-out
predictions, d per cell, per-model, per-game and mean d, the bootstrap interval and
the decision, then checks that planted corruptions are rejected.

Usage: python validate/validate_extension.py [extension.json] [output.json]
"""
import copy
import hashlib
import itertools
import json
import os
import sys

import numpy as np
from scipy.optimize import nnls
from scipy.stats import rankdata

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REPO = os.path.abspath(os.path.join(PKG, "..", "..", "cache", "repos", "GamingAgent-996d848"))
MODELS = ["claude-3-5-sonnet-20241022", "claude-3-7-sonnet-20250219", "gemini-2.5-pro-preview-05-06",
          "llama-4-maverick-17b-128e-instruct-fp8", "gpt-4o-2024-11-20", "o1-2024-12-17",
          "o3-2025-04-16", "o4-mini-2025-04-16"]
COHORT = ["tetris", "ace_attorney", "super_mario_bros", "twenty_forty_eight", "candy_crush"]
CATEGORIES = ["language", "physics", "visual", "math", "coding"]
MARGIN, B, TOL = 0.5, 10000, 1e-9
# Table 3 lists Claude 3.7 as the thinking variant; the release has one Claude 3.7 key.
LABEL = {"claude-3-7-sonnet-20250219": "claude-3-7-sonnet-20250219 (thinking)"}


def sha256(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def game_ranks(perf, game):
    scores = []
    for m in MODELS:
        vals = [s for s in perf.get(m, {}).get("harness_true", {}).get(game, []) if isinstance(s, (int, float))]
        scores.append(float(np.mean(vals)) if vals else -np.inf)
    return np.array([int(r) for r in rankdata(-np.array(scores), method="average")], dtype=float)


def combos(other):
    return [np.array(c, dtype=float).T / 8.0 for c in itertools.product(*[other[k] for k in CATEGORIES])]


def loo_predictions(X_list, y, features):
    """features(X) -> design without offset. Offset and weights are non-negative (NNLS)."""
    n = len(y)
    preds = np.zeros(n)
    for h in range(n):
        train = [i for i in range(n) if i != h]
        A = np.vstack([np.column_stack([np.ones(len(train)), features(X[train])]) for X in X_list])
        t = np.concatenate([y[train] / 8.0 for _ in X_list])
        w, _ = nnls(A, t)
        preds[h] = np.mean([np.concatenate([[1.0], features(X[[h]])[0]]) @ w for X in X_list]) * 8.0
    return preds


def recompute_cells(perf, other):
    Xs = combos(other)
    cells = []
    for g in COHORT:
        y = game_ranks(perf, g)
        pf = loo_predictions(Xs, y, lambda X: X)
        pc = loo_predictions(Xs, y, lambda X: X.mean(axis=1, keepdims=True))
        for i, m in enumerate(MODELS):
            cells.append({"game": g, "model": LABEL.get(m, m), "rank": y[i], "pred_fit": pf[i], "pred_ctrl": pc[i]})
    return cells


def bootstrap(per_model):
    x = np.array(per_model)
    rng = np.random.default_rng(0)
    means = np.array([x[rng.integers(0, len(x), len(x))].mean() for _ in range(B)])
    return float(np.percentile(means, 2.5)), float(np.percentile(means, 97.5))


def decide(mean, lo, hi, same_sign):
    if hi < -MARGIN:
        d = "useful"
    elif lo > MARGIN:
        d = "failure"
    elif lo >= -MARGIN and hi <= MARGIN:
        d = "tie"
    else:
        d = "inconclusive"
    if d in ("useful", "failure") and same_sign < 6:
        d = "inconclusive"
    return d


def check(res, ref):
    """Return a list of (name, ok, detail) for an extension result against the independent reference cells."""
    out = []
    rows = res.get("rows", [])
    keys = [(r["game"], r["model"]) for r in rows]
    expected = [(g, LABEL.get(m, m)) for g in COHORT for m in MODELS]
    out.append(("cohort equals protocol", res.get("cohort") == COHORT, str(res.get("cohort"))))
    out.append(("40 cells, 8 models, no sokoban", res.get("n_cells") == 40 == len(rows) and res.get("n_models") == 8
                and "sokoban" not in {g for g, _ in keys}, f"n_cells={res.get('n_cells')} rows={len(rows)}"))
    out.append(("cell membership and order", keys == expected, "order game-major, models in release order"))
    refmap = {(c["game"], c["model"]): c for c in ref}
    worst = {"rank": 0.0, "pred_fit": 0.0, "pred_ctrl": 0.0, "d": 0.0}
    for r in rows:
        c = refmap.get((r["game"], r["model"]))
        if c is None:
            worst["rank"] = np.inf
            continue
        for k in ("rank", "pred_fit", "pred_ctrl"):
            worst[k] = max(worst[k], abs(r[k] - c[k]))
        dref = abs(c["pred_fit"] - c["rank"]) - abs(c["pred_ctrl"] - c["rank"])
        worst["d"] = max(worst["d"], abs(r["d"] - dref))
    out.append(("game ranks recomputed from released scores", worst["rank"] == 0.0, f"max abs diff {worst['rank']}"))
    out.append(("fitted predictions recomputed (NNLS, offset plus 5 weights)", worst["pred_fit"] < 1e-6,
                f"max abs diff {worst['pred_fit']:.3g}"))
    out.append(("control predictions recomputed (NNLS, offset plus mean rank)", worst["pred_ctrl"] < 1e-6,
                f"max abs diff {worst['pred_ctrl']:.3g}"))
    out.append(("d per cell equals |fit-rank|-|ctrl-rank|", worst["d"] < TOL, f"max abs diff {worst['d']:.3g}"))
    per_model = []
    for m in [LABEL.get(m, m) for m in MODELS]:
        ds = [abs(refmap[(g, m)]["pred_fit"] - refmap[(g, m)]["rank"]) - abs(refmap[(g, m)]["pred_ctrl"] - refmap[(g, m)]["rank"]) for g in COHORT]
        per_model.append(float(np.mean(ds)))
    reported = res.get("per_model_d", [])
    same_set = len(reported) == 8 and max(abs(a - b) for a, b in zip(sorted(reported), sorted(per_model))) < TOL
    moved = [i for i, (a, b) in enumerate(zip(reported, per_model)) if abs(a - b) >= TOL]
    out.append(("per-model d values (5 games averaged first), as a set", same_set,
                f"positions not in release model order: {moved}"))
    per_game = {g: float(np.mean([abs(refmap[(g, m)]["pred_fit"] - refmap[(g, m)]["rank"]) - abs(refmap[(g, m)]["pred_ctrl"] - refmap[(g, m)]["rank"]) for m in [LABEL.get(x, x) for x in MODELS]])) for g in COHORT}
    out.append(("per-game d (8 cells each)", set(res.get("per_game_d", {})) == set(COHORT) and
                all(abs(res["per_game_d"][g] - per_game[g]) < TOL for g in COHORT), ""))
    mean = float(np.mean(per_model))
    out.append(("primary endpoint mean d", abs(res.get("mean_d", np.nan) - mean) < TOL, f"recomputed {mean!r}"))
    # The interval depends on the order of the unlabelled per_model_d list; recompute it on the
    # reported order (once that list is proven to hold the right values) and on the release order.
    lo, hi = bootstrap(reported if same_set else per_model)
    lo_r, hi_r = bootstrap(per_model)
    ci = res.get("ci95", [np.nan, np.nan])
    out.append(("95% percentile bootstrap, 10000 resamples, seed 0", abs(ci[0] - lo) < TOL and abs(ci[1] - hi) < TOL,
                f"recomputed [{lo!r}, {hi!r}] on the reported order; [{lo_r!r}, {hi_r!r}] on the release model order"))
    same = sum(1 for d in per_model if d * mean > 0)
    out.append(("models with d of the same sign as mean", res.get("models_same_sign_as_mean") == same, f"{same} of 8"))
    dec = decide(mean, lo, hi, same)
    out.append(("decision unchanged under release model order", decide(mean, lo_r, hi_r, same) == dec, ""))
    out.append(("decision rule", res.get("decision") == dec, f"recomputed {dec}"))
    return out, {"primary_endpoint": mean, "ci95": [lo, hi], "ci95_release_model_order": [lo_r, hi_r], "decision": dec, "models_same_sign_as_mean": same,
                 "per_model_d": per_model, "per_game_d": per_game}


def corruptions(res):
    def reorder(r):
        r["rows"][0], r["rows"][1] = r["rows"][1], r["rows"][0]
        return r

    def score(r):
        r["rows"][5]["pred_fit"] += 0.01
        return r

    def membership(r):
        r["rows"][3]["model"] = "gpt-4.1-2025-04-14"
        return r

    def label(r):
        r["decision"] = "useful" if r["decision"] != "useful" else "tie"
        return r

    def rank(r):
        r["rows"][9]["rank"] += 1.0
        return r

    def endpoint(r):
        r["mean_d"] += 1e-6
        return r

    return [("swap two rows (reorder)", reorder), ("change one fitted prediction by 0.01 (score change)", score),
            ("replace one held-out model (membership change)", membership), ("flip the decision label", label),
            ("change one game rank by 1", rank), ("shift mean d by 1e-6", endpoint)]


def main():
    ext = sys.argv[1] if len(sys.argv) > 1 else os.path.join(PKG, "results", "extension", "extension.json")
    outp = sys.argv[2] if len(sys.argv) > 2 else os.path.join(PKG, "results", "extension-validation.json")
    perf_p = os.path.join(REPO, "eval", "perf", "model_perf_rank.json")
    other_p = os.path.join(REPO, "eval", "perf", "other_task_rank.json")
    sealed = {}
    with open(os.path.join(PKG, "environment", "inputs.sha256")) as f:
        for line in f:
            h, p = line.split()
            sealed[p] = h
    checks = [("input hash " + rel, sha256(os.path.join(REPO, rel)) == sealed[rel], sealed[rel])
              for rel in ("eval/perf/model_perf_rank.json", "eval/perf/other_task_rank.json")]
    with open(perf_p) as f:
        perf = json.load(f)
    with open(other_p) as f:
        other = json.load(f)
    checks.append(("36 benchmark-row combinations", len(combos(other)) == 36, str(len(combos(other)))))
    ref = recompute_cells(perf, other)
    with open(ext) as f:
        res = json.load(f)
    main_checks, recomputed = check(res, ref)
    checks += main_checks
    tests = []
    for name, fn in corruptions(res):
        bad, _ = check(fn(copy.deepcopy(res)), ref)
        tests.append({"name": name, "rejected": not all(ok for _, ok, _ in bad)})
    record = {"validator": "validate/validate_extension.py", "label": "separately implemented local validation",
              "inputs": {os.path.relpath(ext, PKG): sha256(ext), "cache/repos/GamingAgent-996d848/" + "eval/perf/model_perf_rank.json": sha256(perf_p),
                         "cache/repos/GamingAgent-996d848/eval/perf/other_task_rank.json": sha256(other_p)},
              "passed": all(ok for _, ok, _ in checks) and all(t["rejected"] for t in tests),
              "checks": [{"name": n, "ok": bool(ok), "detail": d} for n, ok, d in checks],
              "corruption_tests": tests, "recomputed": recomputed}
    if outp != "-":
        with open(outp, "x") as f:
            json.dump(record, f, indent=1)
    print(json.dumps({"passed": record["passed"], "failed": [c["name"] for c in record["checks"] if not c["ok"]],
                      "corruptions_rejected": sum(t["rejected"] for t in tests), "of": len(tests),
                      "recomputed": {k: recomputed[k] for k in ("primary_endpoint", "ci95", "decision")}}, indent=1))
    return 0 if record["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
