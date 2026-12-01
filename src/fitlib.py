"""Reimplementation of the lmgame-Bench Section 3.2 rank fit (GamingAgent eval/notebook_utils.py, MIT) plus a closed-form NNLS fit and leave-one-model-out prediction."""
import itertools
import json
import os

import numpy as np
from scipy.optimize import nnls
from scipy.stats import rankdata, spearmanr

REPO = os.environ.get(
    "LMGAME_REPO",
    os.path.join(os.path.dirname(__file__), "..", "..", "..", "cache", "repos", "GamingAgent-996d848"),
)

# Model order of other_task_rank.json, as listed in the released polynomial_model.json config.
MODELS = [
    "claude-3-5-sonnet-20241022",
    "claude-3-7-sonnet-20250219 (thinking)",
    "gemini-2.5-pro-preview-05-06",
    "llama-4-maverick-17b-128e-instruct-fp8",
    "gpt-4o-2024-11-20",
    "o1-2024-12-17",
    "o3-2025-04-16",
    "o4-mini-2025-04-16",
]
# model_perf_rank.json stores the thinking variant without the suffix.
PERF_KEY = {"claude-3-7-sonnet-20250219 (thinking)": "claude-3-7-sonnet-20250219"}
GAMES = ["sokoban", "tetris", "ace_attorney", "super_mario_bros", "twenty_forty_eight", "candy_crush"]
TABLE3_CATS = ["language", "physics", "visual", "math", "coding"]


def load_json(name):
    with open(os.path.join(REPO, "eval", "perf", name)) as f:
        return json.load(f)


def game_scores(perf, game, harness="harness_true"):
    out = []
    for m in MODELS:
        s = perf.get(PERF_KEY.get(m, m), {}).get(harness, {}).get(game, [])
        s = [x for x in s if isinstance(x, (int, float))]
        out.append(float(np.mean(s)) if s else np.nan)
    return np.array(out)


def game_ranks(scores):
    """Rank 1 = best score, ties averaged, missing scores ranked last (released _scores_to_ranks)."""
    s = np.where(np.isnan(scores), -np.inf, scores)
    return rankdata(-s, method="average")


def category_matrices(other, cats):
    return [np.array(other[c], dtype=float) for c in cats]


def batches(mats):
    """One design matrix (models x categories) per combination of benchmark rows across categories."""
    return [np.stack([m[i] for m, i in zip(mats, idx)], axis=0).T
            for idx in itertools.product(*(range(m.shape[0]) for m in mats))]


def poly_features(R, degree):
    """Same column order as sklearn PolynomialFeatures(include_bias=True)."""
    n, k = R.shape
    cols = [np.ones(n)]
    for d in range(1, degree + 1):
        for combo in itertools.combinations_with_replacement(range(k), d):
            cols.append(np.prod(R[:, combo], axis=1))
    return np.stack(cols, axis=1)


def fit_gd(R_list, G, degree=1, lr=5e-3, epochs=1000, scale=8.0, rng=None):
    """Projected gradient descent as released: shuffled batch order, weights clipped at zero after each step."""
    rng = rng if rng is not None else np.random.default_rng(0)
    X_list = [poly_features(R / scale, degree) for R in R_list]
    w = np.zeros(X_list[0].shape[1])
    for _ in range(epochs):
        for i in rng.permutation(len(X_list)):
            X = X_list[i]
            w -= lr * (2.0 * X.T @ (X @ w - G))
            w = np.maximum(w, 0.0)
    return w


def fit_nnls(R_list, G, degree=1, scale=8.0):
    """Closed-form optimum of the same objective: stacked non-negative least squares, bias included."""
    X = np.vstack([poly_features(R / scale, degree) for R in R_list])
    y = np.concatenate([G] * len(R_list))
    w, _ = nnls(X, y)
    return w


def evaluate(w, R_list, G, degree=1, scale=8.0):
    """Mean over batches of (L2 residual / mean(G), Pearson r), as released."""
    res, rs = [], []
    for R in R_list:
        pred = poly_features(R / scale, degree) @ w
        res.append(np.linalg.norm(pred - G) / (np.mean(G) + np.finfo(float).eps))
        if np.std(pred) == 0 or np.std(G) == 0:
            rs.append(0.0)
        else:
            rs.append(float(np.corrcoef(pred, G)[0, 1]))
    return float(np.mean(res)), float(np.mean(rs))


def mean_rank_predictor(R_list):
    """Control: average category rank per model, no fitted weights."""
    return np.mean([R.mean(axis=1) for R in R_list], axis=0)


def lomo(R_list, G, fitter, scale=8.0):
    """Leave one model out: fit on 7 models, predict the held-out model; returns held-out predictions (mean over batches)."""
    n = len(G)
    preds = np.zeros(n)
    for j in range(n):
        keep = np.arange(n) != j
        w = fitter([R[keep] for R in R_list], G[keep])
        preds[j] = np.mean([poly_features(R[j:j + 1] / scale, 1) @ w for R in R_list])
    return preds


def spearman(a, b):
    if np.std(a) == 0 or np.std(b) == 0:
        return 0.0
    return float(spearmanr(a, b).statistic)


def fit_control(R_list, G, scale=8.0):
    """Control fitter: NNLS on offset plus the unweighted mean category rank (one shared feature)."""
    X = np.vstack([np.column_stack([np.ones(len(G)), R.mean(axis=1) / scale]) for R in R_list])
    w, _ = nnls(X, np.concatenate([G] * len(R_list)))
    return w


def lomo_control(R_list, G, scale=8.0):
    n = len(G)
    preds = np.zeros(n)
    for j in range(n):
        keep = np.arange(n) != j
        w = fit_control([R[keep] for R in R_list], G[keep], scale)
        preds[j] = np.mean([w[0] + w[1] * R[j].mean() / scale for R in R_list])
    return preds


def paired_cells(perf, other, games, int_cast=True):
    """Per (game, held-out model): absolute error of the fitted model minus that of the control."""
    rows = []
    R = batches(category_matrices(other, TABLE3_CATS))
    for g in games:
        G = game_ranks(game_scores(perf, g))
        if int_cast:
            G = G.astype(int).astype(float)
        pf = lomo(R, G, fit_nnls)
        pc = lomo_control(R, G)
        for j, m in enumerate(MODELS):
            rows.append({"game": g, "model": m, "rank": float(G[j]), "pred_fit": float(pf[j]), "pred_ctrl": float(pc[j]),
                         "d": float(abs(pf[j] - G[j]) - abs(pc[j] - G[j]))})
    return rows


def cluster_bootstrap(rows, n_boot=10000, seed=0):
    """Mean paired difference with a 95% percentile interval, resampling held-out models (the independent unit)."""
    models = sorted({r["model"] for r in rows})
    per_model = np.array([np.mean([r["d"] for r in rows if r["model"] == m]) for m in models])
    rng = np.random.default_rng(seed)
    boots = per_model[rng.integers(0, len(models), size=(n_boot, len(models)))].mean(axis=1)
    lo, hi = np.percentile(boots, [2.5, 97.5])
    return float(per_model.mean()), float(lo), float(hi), per_model.tolist()


def decide(mean, lo, hi, margin):
    if hi < -margin:
        return "useful"
    if lo > margin:
        return "failure"
    if lo >= -margin and hi <= margin:
        return "tie"
    return "inconclusive"
