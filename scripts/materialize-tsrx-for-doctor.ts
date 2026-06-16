/**
 * POC: materialize `.tsrx` → `.tsx` so react-doctor / oxlint can scan component code.
 *
 * React Doctor only lints `.tsx`/`.jsx` via oxlint (oxc). TSRX uses a different
 * syntax, but `@tsrx/react` already compiles to TSX with source maps — same trick
 * the Vite plugin uses at build time.
 *
 * Usage:
 *   bun scripts/materialize-tsrx-for-doctor.ts              # write mirror tree
 *   bun scripts/materialize-tsrx-for-doctor.ts --lint       # mirror + react-doctor (also: bun run doctor:tsrx)
 *   bun scripts/materialize-tsrx-for-doctor.ts --lint --probe   # inject a known violation
 *
 *   bun scripts/materialize-tsrx-for-doctor.ts --lint --fail-on warning
 *
 * Output: `.tmp/tsrx-doctor/` (gitignored). Diagnostics are remapped back to `.tsrx`
 * paths/lines when `--lint` runs. In GitHub Actions, emits workflow annotations.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "@tsrx/react";
import { originalPositionFor, TraceMap } from "@jridgewell/trace-mapping";
import { diagnose, type Diagnostic } from "react-doctor/api";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, ".tmp", "tsrx-doctor");
const SRC = path.join(ROOT, "src");

const DOCS_RULES_BASE = "https://react.doctor/docs/rules";
const FRAME_CONTEXT_LINES = 1;

type FailOn = "none" | "error" | "warning";

const argv = process.argv.slice(2);
const args = new Set(argv);
const shouldLint = args.has("--lint");
const verbose = args.has("--verbose");
const probe = args.has("--probe");

function parseFailOn(): FailOn {
  const index = argv.indexOf("--fail-on");
  const value = index >= 0 ? argv[index + 1] : undefined;
  if (value === "error" || value === "warning" || value === "none") return value;
  if (index >= 0) {
    console.warn(`Unknown --fail-on value "${value}", using "none"`);
  }
  return "none";
}

const failOn = parseFailOn();
const isCi = process.env.CI === "true" || process.env.GITHUB_ACTIONS === "true";

/** Replace `.tsrx` module specifiers with `.tsx` in import/export strings. */
function rewriteTsrxImports(source: string): string {
  return source.replace(/\.tsrx(?=(?:['"]|$|\?))/g, ".tsx");
}

interface MaterializedFile {
  generatedRelative: string;
  sourceRelative: string;
  traceMap: TraceMap;
}

interface RemappedDiagnostic {
  sourceRelative: string;
  line: number;
  column: number;
  compiledRelative: string;
  compiledLine: number;
  compiledColumn: number;
  plugin: string;
  rule: string;
  severity: string;
  message: string;
  help?: string;
  url?: string;
}

function walk(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(absolute));
    else files.push(absolute);
  }
  return files;
}

function copyProjectConfig(outDir: string): void {
  for (const name of ["package.json", "tsconfig.json", "doctor.config.ts", "bunfig.toml"]) {
    const from = path.join(ROOT, name);
    if (fs.existsSync(from)) {
      fs.copyFileSync(from, path.join(outDir, name));
    }
  }

  const nodeModules = path.join(ROOT, "node_modules");
  const linkTarget = path.join(outDir, "node_modules");
  if (fs.existsSync(nodeModules) && !fs.existsSync(linkTarget)) {
    fs.symlinkSync(nodeModules, linkTarget, "dir");
  }
}

function materialize(): MaterializedFile[] {
  if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, "src"), { recursive: true });
  copyProjectConfig(OUT);

  const materialized: MaterializedFile[] = [];
  const allSourceFiles = walk(SRC);

  for (const absolute of allSourceFiles) {
    const relativeFromSrc = path.relative(SRC, absolute);
    const outAbsolute = path.join(OUT, "src", relativeFromSrc);

    if (absolute.endsWith(".tsrx")) {
      let sourceText = fs.readFileSync(absolute, "utf8");
      if (probe && relativeFromSrc === "App.tsrx") {
        sourceText +=
          "\nexport function DoctorProbe()@{ return <ul>{['a','b'].map((item, i) => <li key={i}>{item}</li>)}</ul> }\n";
      }
      const sourceRelative = path.join("src", relativeFromSrc);
      const generatedRelative = sourceRelative.replace(/\.tsrx$/, ".tsx");

      const { code, map, errors } = compile(sourceText, sourceRelative as `${string}.tsrx`);
      if (errors.length > 0) {
        console.warn(`Compile warnings for ${sourceRelative}:`);
        for (const err of errors) console.warn(`  ${err.message}`);
      }

      const generatedCode = rewriteTsrxImports(code);
      const outPath = path.join(OUT, generatedRelative);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, generatedCode);

      const traceMap = new TraceMap({
        ...map,
        sourceRoot: path.join(OUT, "src"),
      });

      materialized.push({ generatedRelative, sourceRelative, traceMap });

      if (verbose) {
        console.log(`compiled  ${sourceRelative} → ${generatedRelative}`);
      }
      continue;
    }

    fs.mkdirSync(path.dirname(outAbsolute), { recursive: true });
    if (/\.(ts|tsx|js|jsx|mts|mjs)$/.test(absolute)) {
      const text = rewriteTsrxImports(fs.readFileSync(absolute, "utf8"));
      fs.writeFileSync(outAbsolute, text);
    } else {
      fs.copyFileSync(absolute, outAbsolute);
    }
  }

  return materialized;
}

function normalizeDiagnosticPath(filePath: string): string {
  const normalized = filePath.replace(/\\/g, "/");
  return path.isAbsolute(normalized)
    ? path.relative(ROOT, normalized).replace(/\\/g, "/")
    : normalized.replace(/^\.\//, "");
}

function ruleDocsUrl(plugin: string, rule: string): string {
  return `${DOCS_RULES_BASE}/${plugin}/${rule}`;
}

function hasPublishedFixRecipe(plugin: string): boolean {
  return plugin === "react-doctor";
}

function remapDiagnostics(
  diagnostics: Diagnostic[],
  materialized: MaterializedFile[],
): RemappedDiagnostic[] {
  const byGenerated = new Map(
    materialized.map((entry) => [
      path.join(".tmp", "tsrx-doctor", entry.generatedRelative).replace(/\\/g, "/"),
      entry,
    ]),
  );

  const remapped: RemappedDiagnostic[] = [];

  for (const diagnostic of diagnostics) {
    if (diagnostic.line == null) continue;

    const compiledRelative = normalizeDiagnosticPath(diagnostic.filePath);
    const entry = byGenerated.get(compiledRelative);
    if (!entry) continue;

    const compiledLine = diagnostic.line;
    const compiledColumn = diagnostic.column ?? 1;

    const original = originalPositionFor(entry.traceMap, {
      line: compiledLine,
      column: Math.max(0, compiledColumn - 1),
      bias: -1,
    });

    remapped.push({
      sourceRelative: entry.sourceRelative,
      line: original.line ?? compiledLine,
      column: (original.column ?? compiledColumn - 1) + 1,
      compiledRelative,
      compiledLine,
      compiledColumn,
      plugin: diagnostic.plugin,
      rule: diagnostic.rule,
      severity: diagnostic.severity,
      message: diagnostic.message,
      help: diagnostic.help,
      url: diagnostic.url,
    });
  }

  return remapped;
}

function formatSourceFrame(sourceRelative: string, line: number): string[] {
  const absolute = path.join(ROOT, sourceRelative);
  if (!fs.existsSync(absolute)) return [];

  const lines = fs.readFileSync(absolute, "utf8").split("\n");
  const targetLine = line - 1;
  const start = Math.max(0, targetLine - FRAME_CONTEXT_LINES);
  const end = Math.min(lines.length - 1, targetLine + FRAME_CONTEXT_LINES);
  const width = String(end + 1).length;

  const frame: string[] = [];
  for (let index = start; index <= end; index++) {
    const marker = index === targetLine ? ">" : " ";
    const lineNo = String(index + 1).padStart(width, " ");
    frame.push(`${marker} ${lineNo} | ${lines[index] ?? ""}`);
  }
  return frame;
}

function printDiagnostic(diagnostic: RemappedDiagnostic): void {
  const loc = `${diagnostic.sourceRelative}:${diagnostic.line}:${diagnostic.column}`;

  console.log(`[${diagnostic.severity}] ${diagnostic.plugin}/${diagnostic.rule}`);
  console.log(`  fix: ${loc}`);
  console.log(`  ${diagnostic.message.split("\n")[0]}`);

  if (diagnostic.help && diagnostic.help !== diagnostic.message) {
    console.log(`  help: ${diagnostic.help.split("\n")[0]}`);
  }

  const frame = formatSourceFrame(diagnostic.sourceRelative, diagnostic.line);
  if (frame.length > 0) {
    console.log();
    for (const line of frame) console.log(`  ${line}`);
  }

  console.log();
  console.log(
    `  (linted via compiled ${diagnostic.compiledRelative}:${diagnostic.compiledLine}:${diagnostic.compiledColumn})`,
  );

  if (hasPublishedFixRecipe(diagnostic.plugin)) {
    console.log(`  recipe: ${ruleDocsUrl(diagnostic.plugin, diagnostic.rule)}`);
  } else if (diagnostic.url) {
    console.log(`  docs: ${diagnostic.url}`);
  }

  console.log();
}

function escapeAnnotationMessage(message: string): string {
  return message.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
}

function emitGitHubAnnotation(diagnostic: RemappedDiagnostic): void {
  if (!isCi) return;

  const level = diagnostic.severity === "error" ? "error" : "warning";
  const title = `${diagnostic.plugin}/${diagnostic.rule}`;
  const message = escapeAnnotationMessage(diagnostic.message.split("\n")[0] ?? title);
  console.log(
    `::${level} file=${diagnostic.sourceRelative},line=${diagnostic.line},col=${diagnostic.column},title=${escapeAnnotationMessage(title)}::${message}`,
  );
}

function emitJobSummary(remapped: RemappedDiagnostic[], score: number | undefined): void {
  if (!isCi || !process.env.GITHUB_STEP_SUMMARY) return;

  const lines = [
    "## React Doctor — TSRX components",
    "",
    `Score: **${score ?? "?"}** · ${remapped.length} finding(s) in \`.tsrx\` source`,
    "",
  ];

  if (remapped.length === 0) {
    lines.push("_No issues in materialized `.tsrx` components._");
  } else {
    lines.push("| Severity | Rule | Location |");
    lines.push("| --- | --- | --- |");
    for (const diagnostic of remapped) {
      const loc = `\`${diagnostic.sourceRelative}:${diagnostic.line}\``;
      lines.push(`| ${diagnostic.severity} | \`${diagnostic.plugin}/${diagnostic.rule}\` | ${loc} |`);
    }
  }

  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
}

function shouldFail(remapped: RemappedDiagnostic[]): boolean {
  if (failOn === "none") return false;
  if (failOn === "warning") return remapped.length > 0;
  return remapped.some((diagnostic) => diagnostic.severity === "error");
}

async function runDoctor(): Promise<number> {
  const materialized = materialize();
  const includePaths = materialized.map((entry) =>
    path.join(".tmp", "tsrx-doctor", entry.generatedRelative),
  );

  const result = await diagnose(ROOT, {
    includePaths,
    deadCode: false,
    lint: true,
  });

  const remapped = remapDiagnostics(result.diagnostics, materialized);

  console.log(`Materialized ${materialized.length} .tsrx file(s) → .tmp/tsrx-doctor/`);
  console.log(
    `Score: ${result.score?.score ?? "?"} (${result.diagnostics.filter((d) => d.severity === "error").length} errors, ${result.diagnostics.filter((d) => d.severity === "warning").length} warnings on compiled TSX)`,
  );

  if (remapped.length === 0) {
    console.log("\nNo issues on materialized .tsrx components.");
    emitJobSummary(remapped, result.score?.score);
    return 0;
  }

  console.log(`\n${remapped.length} issue(s) — fix in .tsrx source (paths relative to repo root):\n`);

  for (const diagnostic of remapped) {
    emitGitHubAnnotation(diagnostic);
    printDiagnostic(diagnostic);
  }

  emitJobSummary(remapped, result.score?.score);

  if (shouldFail(remapped)) {
    const errors = remapped.filter((d) => d.severity === "error").length;
    const warnings = remapped.filter((d) => d.severity === "warning").length;
    console.error(
      `\nFailed (--fail-on ${failOn}): ${errors} error(s), ${warnings} warning(s) in .tsrx components.`,
    );
    return 1;
  }

  return 0;
}

async function main(): Promise<void> {
  if (shouldLint) {
    const code = await runDoctor();
    process.exit(code);
    return;
  }

  const materialized = materialize();
  console.log(`Materialized ${materialized.length} .tsrx file(s) → .tmp/tsrx-doctor/`);
  for (const entry of materialized) {
    console.log(`  ${entry.sourceRelative} → ${entry.generatedRelative}`);
  }
  console.log(`\nRun react-doctor on the mirror:\n  bun scripts/materialize-tsrx-for-doctor.ts --lint`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
