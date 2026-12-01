"""Write public/data.json from validated results only. Fails if a validation did not pass or its input hash changed."""
import hashlib
import json
import os

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ROOT = os.path.abspath(os.path.join(PKG, "..", ".."))
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "data.json")
GAME_NAMES = {"tetris": "Tetris", "ace_attorney": "Ace Attorney", "super_mario_bros": "Super Mario Bros",
              "twenty_forty_eight": "2048", "candy_crush": "Candy Crush"}


def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def resolve(rel):
    # Shared downloads live in the research root cache, not inside the package.
    for base in (PKG, ROOT):
        p = os.path.join(base, rel)
        if os.path.exists(p):
            return p
    raise AssertionError(f"input {rel} not found")


def project(ext):
    return {
        "games": [{"id": g, "name": GAME_NAMES[g]} for g in ext["cohort"]],
        "models": sorted({r["model"] for r in ext["rows"]}, key=[r["model"] for r in ext["rows"]].index),
        "rows": [{k: r[k] for k in ("game", "model", "rank", "pred_fit", "pred_ctrl", "d")} for r in ext["rows"]],
        "per_game_d": ext["per_game_d"],
        "margin": ext["margin"],
        "decision": ext["decision"],
    }


def main():
    validations = [f for f in os.listdir(os.path.join(PKG, "results")) if f.endswith("-validation.json")]
    assert validations, "no validation results"
    for name in validations:
        rec = json.load(open(os.path.join(PKG, "results", name)))
        assert rec["passed"] is True, f"{name} did not pass"
        for rel, digest in rec["inputs"].items():
            assert sha256(resolve(rel)) == digest, f"{rel} changed after {name}"
    claims = json.load(open(os.path.join(PKG, "claims.json")))["claims"]
    ext = json.load(open(os.path.join(PKG, "results", "extension", "extension.json")))
    data = {"schema": 1, "package_version": "1.0.0", "claims": [{k: c[k] for k in ("id", "text", "display_values")} for c in claims]}
    data.update(project(ext))
    body = json.dumps(data, sort_keys=True)
    data["data_sha256"] = hashlib.sha256(body.encode()).hexdigest()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(data, f, indent=1)
    print("wrote", os.path.relpath(OUT, PKG))


if __name__ == "__main__":
    main()
