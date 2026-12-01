"""Baseline: replay Table 3 and the released degree 2 fits from released outputs. Writes results/baseline/ once."""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
import fitlib as F  # noqa: E402

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
INT_CAST = "--int-cast" in sys.argv
OUT = os.path.join(PKG, "results", "baseline-intcast" if INT_CAST else "baseline")

COMBS = {
    "Comb1_KnowPuzVisMathCode": ["knowledge", "puzzle", "visual", "math", "coding"],
    "Comb2_KnowVisMathCode": ["knowledge", "visual", "math", "coding"],
    "Comb3_LangPhyVisMathCode": ["language", "physics", "visual", "math", "coding"],
    "Comb4_KnowMathCode": ["knowledge", "math", "coding"],
}
TABLE3 = {"sokoban": (0.930, 0.4758), "tetris": (0.825, 0.814), "ace_attorney": (0.853, 0.800),
          "super_mario_bros": (0.295, 1.377), "twenty_forty_eight": (0.248, 1.467), "candy_crush": (0.864, 0.730)}


def main():
    os.makedirs(OUT, exist_ok=False)
    perf, other = F.load_json("model_perf_rank.json"), F.load_json("other_task_rank.json")
    released = F.load_json("polynomial_model.json")
    out = {"game_ranks": {}, "table3": {}, "released_deg2": {}}
    for g in F.GAMES:
        G = F.game_ranks(F.game_scores(perf, g))
        if INT_CAST:
            # The release truncates averaged tie ranks with astype(int) before fitting.
            G = G.astype(int).astype(float)
        out["game_ranks"][g] = G.tolist()
        R = F.batches(F.category_matrices(other, F.TABLE3_CATS))
        w_gd = F.fit_gd(R, G, rng=np.random.default_rng(0))
        w_nn = F.fit_nnls(R, G)
        re_gd, r_gd = F.evaluate(w_gd, R, G)
        re_nn, r_nn = F.evaluate(w_nn, R, G)
        rep_r, rep_re = TABLE3[g]
        out["table3"][g] = {"reported_r": rep_r, "reported_re": rep_re, "gd_r": r_gd, "gd_re": re_gd,
                            "gd_w": w_gd.tolist(), "nnls_r": r_nn, "nnls_re": re_nn, "nnls_w": w_nn.tolist(),
                            "match": abs(r_gd - rep_r) <= 0.05 and abs(re_gd - rep_re) <= 0.10}
        for comb, cats in COMBS.items():
            Rc = F.batches(F.category_matrices(other, cats))
            w2 = F.fit_gd(Rc, G, degree=2, rng=np.random.default_rng(0))
            res = [np.linalg.norm(F.poly_features(Rb / 8.0, 2) @ w2 - G) / np.mean(G) for Rb in Rc]
            ours = float(np.mean(res))
            rel = released[g][comb]["evaluation"]["avg_residual_error"]
            out["released_deg2"][f"{g}/{comb}"] = {"released": rel, "ours": ours, "match": abs(ours - rel) <= 0.05}
    t3 = sorted(F.GAMES, key=lambda g: out["table3"][g]["gd_r"])
    out["summary"] = {
        "table3_matches": sum(v["match"] for v in out["table3"].values()),
        "released_deg2_matches": sum(v["match"] for v in out["released_deg2"].values()),
        "released_deg2_total": len(out["released_deg2"]),
        "ordering_ok": t3[-1] == "sokoban" and set(t3[:2]) == {"super_mario_bros", "twenty_forty_eight"},
        "gd_r_order_low_to_high": t3,
    }
    with open(os.path.join(OUT, "baseline.json"), "x") as f:
        json.dump(out, f, indent=1)
    print(json.dumps(out["summary"], indent=1))
    for g, v in out["table3"].items():
        print(f"{g:20s} rep r {v['reported_r']:.3f} RE {v['reported_re']:.3f} | GD r {v['gd_r']:.3f} RE {v['gd_re']:.3f} | NNLS r {v['nnls_r']:.3f} RE {v['nnls_re']:.3f}")


if __name__ == "__main__":
    main()
