# Deterministic Rubik's Cube Solver

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/noonecare-id/makefun-rubiks-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/noonecare-id/makefun-rubiks-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

A dependency-free two-phase solver written from scratch. Startup builds cubie coordinate move tables and paired breadth-first pruning tables. IDA* searches for subgroup entries, then searches corner, edge and slice permutations to finish. Multiple candidates compete for the shortest solution under a deterministic node budget.

Run with Node 22.18 or newer:

```sh
MAKEFUN_INPUT_DIR=/path/to/input MAKEFUN_OUTPUT_DIR=/tmp/cube-output node main.ts
```

Input contains i001 through i010, each with cube.txt. Defaults are /input and /output. No random or clock-based choices are used.
