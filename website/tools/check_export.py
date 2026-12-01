"""Accept an exported cell only if it matches dist/data.json exactly and its provenance is intact."""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def check(path, data_path):
    exp = json.load(open(path))
    data = json.load(open(data_path))
    problems = []
    if exp.get("schema") != 1:
        problems.append("schema is not 1")
    if exp.get("package_version") != data["package_version"]:
        problems.append("package_version differs")
    if exp.get("data_sha256") != data["data_sha256"]:
        problems.append("data_sha256 differs")
    ids = {c["id"] for c in data["claims"]}
    if not exp.get("claim_ids") or not set(exp["claim_ids"]) <= ids:
        problems.append("claim_ids missing or unknown")
    cells = exp.get("cells") or []
    if not cells:
        problems.append("no cells")
    rows = {(r["game"], r["model"]): r for r in data["rows"]}
    for cell in cells:
        row = rows.get((cell.get("game"), cell.get("model")))
        if not row:
            problems.append(f"unknown cell {cell.get('game')} / {cell.get('model')}")
            continue
        for k in ("rank", "pred_fit", "pred_ctrl", "d"):
            if cell.get(k) != row[k]:
                problems.append(f"{cell['game']} / {cell['model']}: {k} differs")
        if abs(abs(row["pred_fit"] - row["rank"]) - abs(row["pred_ctrl"] - row["rank"]) - cell.get("d", 0)) > 1e-9:
            problems.append(f"{cell['game']} / {cell['model']}: d is not |fit - rank| - |control - rank|")
        closer = "fitted" if cell["d"] < 0 else "control" if cell["d"] > 0 else "equal"
        if cell.get("closer") != closer:
            problems.append(f"{cell['game']} / {cell['model']}: closer label wrong")
    return problems


def main():
    if len(sys.argv) < 2:
        print("usage: check_export.py <export.json> [data.json]")
        sys.exit(2)
    data_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "..", "dist", "data.json")
    problems = check(sys.argv[1], data_path)
    for p in problems:
        print("FAIL", p)
    print("export check", "FAIL" if problems else "PASS")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
