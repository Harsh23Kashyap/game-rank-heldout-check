import os
import sys

import numpy as np
import pytest

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, os.path.join(PKG, "scripts"))
import fitlib as F  # noqa: E402


def test_poly_features_order_matches_sklearn_layout():
    X = F.poly_features(np.array([[2.0, 3.0]]), 2)
    assert X.tolist() == [[1.0, 2.0, 3.0, 4.0, 6.0, 9.0]]


def test_ranks_best_is_one_ties_averaged_missing_last():
    assert F.game_ranks(np.array([5.0, 9.0, 5.0, np.nan])).tolist() == [2.5, 1.0, 2.5, 4.0]


def test_nnls_and_gd_agree_on_exact_linear_target():
    rng = np.random.default_rng(1)
    R = [rng.uniform(1, 8, size=(8, 3)) for _ in range(2)]
    G = 0.5 + R[0] @ np.array([0.2, 0.0, 0.7]) / 8.0
    w_n = F.fit_nnls(R[:1], G)
    w_g = F.fit_gd(R[:1], G, epochs=20000)
    assert np.allclose(w_n, w_g, atol=1e-2)
    assert (w_n >= 0).all()


def test_lomo_does_not_see_held_out_target():
    R = [np.arange(1.0, 9.0).reshape(-1, 1).repeat(2, axis=1)]
    G = np.arange(1.0, 9.0)
    G2 = G.copy()
    G2[3] = 100.0
    p1 = F.lomo(R, G, F.fit_nnls)[3]
    p2 = F.lomo(R, G2, F.fit_nnls)[3]
    assert p1 == pytest.approx(p2)


def test_decide_rules():
    assert F.decide(-1.0, -1.2, -0.8, 0.5) == "useful"
    assert F.decide(1.0, 0.8, 1.2, 0.5) == "failure"
    assert F.decide(0.0, -0.3, 0.3, 0.5) == "tie"
    assert F.decide(0.3, -0.1, 0.7, 0.5) == "inconclusive"


def test_runner_refuses_without_seal(tmp_path):
    import run_extension
    with pytest.raises(SystemExit, match="no seal"):
        run_extension.main(pkg=str(tmp_path), out_dir=str(tmp_path / "out"))


def test_runner_refuses_to_overwrite(tmp_path):
    import json
    import run_extension
    (tmp_path / "results").mkdir()
    (tmp_path / "results" / "freeze.json").write_text(json.dumps({"files": {}}))
    out = tmp_path / "out"
    out.mkdir()
    (out / "extension.json").write_text("{}")
    with pytest.raises(SystemExit, match="exists"):
        run_extension.main(pkg=str(tmp_path), out_dir=str(out))
