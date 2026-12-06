import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { initialize, solve } from './solver.mjs';

const input = process.env.MAKEFUN_INPUT_DIR || '/input';
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';
initialize();
for (let i = 1; i <= 10; i++) {
  const id = `i${String(i).padStart(3, '0')}`;
  const cube = readFileSync(join(input, id, 'cube.txt'), 'utf8').trim();
  const solution = solve(cube);
  mkdirSync(join(output, id), { recursive: true });
  writeFileSync(join(output, id, 'solution.txt'), solution + '\n');
}
