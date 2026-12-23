/** Runs the test suites as parallel processes: node qa/run.mjs [fidelity] [motion] [controls] */
import { spawn } from 'node:child_process';
import path from 'node:path';

const parts = {
  fidelity: ['fidelity.mjs --shard 1/1'],
  motion: ['motion.mjs --shard 1/3', 'motion.mjs --shard 2/3', 'motion.mjs --shard 3/3'],
  controls: ['controls.mjs'],
};
const wanted = process.argv.slice(2).filter((a) => a in parts);
const jobs = (wanted.length ? wanted : Object.keys(parts)).flatMap((k) => parts[k]);

/** Each job runs its own browser, so only a few run at once. */
const AT_ONCE = 3;
let failed = false;
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  while (jobs.length) {
    const [file, ...args] = jobs.shift().split(' ');
    const child = spawn(process.execPath, [path.join(import.meta.dirname, file), ...args]);
    let log = '';
    child.stdout.on('data', (d) => { log += d; });
    child.stderr.on('data', (d) => { log += d; });
    const code = await new Promise((done) => child.on('close', done));
    console.log(`--- ${file} ${args.join(' ')}\n${log.trim()}`);
    if (code) failed = true;
  }
}));
process.exit(failed ? 1 : 0);
