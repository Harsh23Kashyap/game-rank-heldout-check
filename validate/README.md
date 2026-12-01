# validate

validate_extension.py: separately implemented check that imports no package code. It recomputes ranks, both held-out predictions, every cell, the mean difference, the seed 0 bootstrap and the decision, and rejects 6 planted corruptions. Usage: `python validate/validate_extension.py <extension.json> <output path or ->`.
