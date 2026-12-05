// Runs the contract tests with Hardhat 3's built-in coverage, then rebuilds
// the normal artifacts. `hardhat test --coverage` leaves coverage-instrumented
// bytecode in artifacts/, which a plain `hardhat node` cannot deploy (the
// backend e2e suites and the scenario deploy from artifacts/). The rebuild
// runs whether or not the tests passed; the exit code is the tests'.
import { spawnSync } from 'node:child_process';

const run = (args) =>
  spawnSync('npx', ['hardhat', ...args], {
    stdio: 'inherit',
    // npx is npx.cmd on Windows, which Node runs only through a shell.
    shell: process.platform === 'win32',
  }).status ?? 1;

const status = run(['test', '--coverage']);
const rebuilt = run(['clean']) === 0 && run(['build', '--quiet']) === 0;
if (!rebuilt) console.error('coverage: rebuilding the normal artifacts failed; run `npm run build`');
process.exit(status !== 0 ? status : rebuilt ? 0 : 1);
