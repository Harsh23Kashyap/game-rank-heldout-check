# scripts

- baseline.py: Table 3 and degree 2 replay against released outputs (`--int-cast` for the integer rank variant). Refuses to overwrite its output folder.
- power_dev.py: Sokoban development slice used to size the study before the seal.
- run_extension.py: the sealed leave-one-model-out extension, writes results/extension/.
- arm_errors.py: mean absolute error per arm, read from results/extension/extension.json only.
