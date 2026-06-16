/**
 * Run react-doctor on TSRX components (via compile materialization) and the full project.
 *
 * Use this locally / in agent workflows — not in CI (GitHub Action still uses plain react-doctor).
 */

import { spawnSync } from "node:child_process";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const doctorBin = path.join(ROOT, "node_modules", ".bin", "react-doctor");

function section(title: string): void {
  console.log(`\n${"─".repeat(60)}`);
  console.log(title);
  console.log(`${"─".repeat(60)}\n`);
}

function run(label: string, command: string, args: string[]): void {
  section(label);
  const result = spawnSync(command, args, { cwd: ROOT, stdio: "inherit" });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run(
  "1/2 — TSRX components (.tsrx source, compiled for oxlint)",
  process.execPath,
  [path.join(ROOT, "scripts/materialize-tsrx-for-doctor.ts"), "--lint"],
);

run("2/2 — Full project (routes, config, dead-code)", doctorBin, ["-y", "."]);

section("Done");
console.log("TSRX component issues are listed above under step 1.");
console.log("Route/config issues are in step 2 (or `bun run doctor` alone).\n");
