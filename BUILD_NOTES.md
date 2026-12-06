# Build notes

Written from scratch in this session with no dependencies, downloaded code, or precomputed tables. The kit's starter LICENSE is copied unchanged.

The solver generates all 18 cubie moves and coordinate transitions at startup. Phase-one pruning pairs twist/slice and flip/slice coordinates. Phase-two pruning pairs corner/slice and edge/slice permutations. Breadth-first table construction gives admissible bounds for two IDA* searches. Canonical move ordering removes adjacent turns of the same face and duplicate orders of commuting opposite faces.

Multiple phase-one subgroup entries are completed, retaining the shortest complete solution. The improvement budget is 2,000,000 visited nodes per cube; each subgroup candidate receives at most 150,000 phase-two nodes. The overall budget becomes binding after a solution exists so that finding an initial answer takes priority. All decisions use fixed traversal order and node counts, with no clock or randomness.

Official process-driver practice verification: score 632,291 versus house baseline 585,405; all ten instances passed; executions reproduced byte for byte. Execution walls were 2.5 and 2.2 seconds. Per-case points x 1,000:

| Case | Points |
| --- | ---: |
| i001 | 664399 |
| i002 | 592000 |
| i003 | 608163 |
| i004 | 555556 |
| i005 | 767313 |
| i006 | 555556 |
| i007 | 623140 |
| i008 | 698615 |
| i009 | 650000 |
| i010 | 608163 |

After that verification, a separate revision added the coordinate documentation and named node-budget constants without changing their values or search behavior.

From the kit directory, rerun:

```sh
node cli/makefun.mjs grade-local --kit . --bot /home/hatch/workspace/makefun-rubiks-20261206/entry --driver process --worktree
```

After committing, omit --worktree to grade the committed snapshot. Node 22.18+ runs main.ts directly. MAKEFUN_INPUT_DIR and MAKEFUN_OUTPUT_DIR override /input and /output. The process-driver timings describe this machine; the pinned server runtime and unseen cubes may differ.
