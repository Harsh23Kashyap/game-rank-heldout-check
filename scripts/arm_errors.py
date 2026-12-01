"""Mean absolute rank error of each arm over the 40 held-out cells, from the extension output."""
import json
import pathlib

pkg = pathlib.Path(__file__).resolve().parent.parent
rows = json.loads((pkg / "results/extension/extension.json").read_text())["rows"]
fit = [abs(r["pred_fit"] - r["rank"]) for r in rows]
ctrl = [abs(r["pred_ctrl"] - r["rank"]) for r in rows]
out = {
    "source": "results/extension/extension.json",
    "n_cells": len(rows),
    "mean_abs_error_fitted": sum(fit) / len(fit),
    "mean_abs_error_control": sum(ctrl) / len(ctrl),
    "cells_fitted_lower_error": sum(f < c for f, c in zip(fit, ctrl)),
}
(pkg / "results/arm-errors.json").write_text(json.dumps(out, indent=1) + "\n")
print(out)
