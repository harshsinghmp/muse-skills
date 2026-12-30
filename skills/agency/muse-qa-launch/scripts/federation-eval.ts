#!/usr/bin/env bun
/**
 * federation-eval.ts — deterministic local federation for the evals golden set.
 *
 * First slice of distributed evaluation federation: one process partitions a
 * golden set, runs the existing deterministic dual-judge consensus per shard in
 * separate Bun processes, and merges the verdicts. No network, no model calls,
 * no shared mutable state. A remote transport can be added behind the same
 * shard/merge contract once a multi-machine use case exists.
 *
 * Usage:
 *   bun federation-eval.ts --input golden.json [--workers 2] [--json]
 *   bun federation-eval.ts --worker shard.json        # internal
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { type DualJudgeVerdict, type EvaluationSample, evaluateDualModelConsensus } from "./eval-runner";

export interface WorkerResult {
  workerId: number;
  verdicts: DualJudgeVerdict[];
}

export interface MergeReport {
  verdicts: DualJudgeVerdict[];
  duplicates: string[];
  missing: string[];
  unknown: string[];
}

export function partitionSamples<T extends { sampleId: string }>(samples: T[], workers: number): T[][] {
  if (!Number.isInteger(workers) || workers < 1) throw new Error("workers must be a positive integer");
  if (samples.length === 0) return [];
  const count = Math.min(workers, samples.length);
  const shards = Array.from({ length: count }, () => [] as T[]);
  const ordered = [...samples].sort((a, b) => a.sampleId.localeCompare(b.sampleId));
  for (const [index, sample] of ordered.entries()) shards[index % count].push(sample);
  return shards;
}

export function mergeFederation(results: WorkerResult[], expectedIds: string[]): MergeReport {
  const expected = new Set(expectedIds);
  const seen = new Map<string, DualJudgeVerdict>();
  const duplicates = new Set<string>();
  const unknown = new Set<string>();
  for (const result of results) {
    for (const verdict of result.verdicts) {
      if (!expected.has(verdict.sampleId)) {
        unknown.add(verdict.sampleId);
        continue;
      }
      if (seen.has(verdict.sampleId)) duplicates.add(verdict.sampleId);
      else seen.set(verdict.sampleId, verdict);
    }
  }
  return {
    verdicts: [...seen.values()].sort((a, b) => a.sampleId.localeCompare(b.sampleId)),
    duplicates: [...duplicates].sort(),
    missing: [...expected].filter((id) => !seen.has(id)).sort(),
    unknown: [...unknown].sort(),
  };
}

function evaluateShard(workerId: number, samples: EvaluationSample[]): WorkerResult {
  return {
    workerId,
    verdicts: samples.map((sample) => evaluateDualModelConsensus(sample)),
  };
}

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

function main(): number {
  const { values } = parseArgs({
    options: {
      input: { type: "string" },
      worker: { type: "string" },
      workers: { type: "string", default: "2" },
      json: { type: "boolean", default: false },
    },
  });

  if (values.worker) {
    const shard = readJson<{ workerId: number; samples: EvaluationSample[] }>(values.worker);
    process.stdout.write(`${JSON.stringify(evaluateShard(shard.workerId, shard.samples))}\n`);
    return 0;
  }

  if (!values.input) {
    console.error("Usage: federation-eval.ts --input <golden.json> [--workers N] [--json]");
    return 2;
  }
  const samples = readJson<EvaluationSample[]>(values.input);
  const ids = samples.map((sample) => sample.sampleId);
  if (new Set(ids).size !== ids.length) {
    console.error("❌ golden set has duplicate sampleId values");
    return 2;
  }
  const workers = Number(values.workers);
  const shards = partitionSamples(samples, workers);
  if (shards.length === 0) {
    if (values.json) console.log(JSON.stringify({ workers: 0, verdicts: [], passRate: 0 }));
    else console.log("No samples to evaluate.");
    return 0;
  }

  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "muse-federation-"));
  try {
    const results: WorkerResult[] = [];
    for (let i = 0; i < shards.length; i++) {
      const shardFile = path.join(tempRoot, `shard-${i}.json`);
      fs.writeFileSync(shardFile, JSON.stringify({ workerId: i, samples: shards[i] }));
      const child = Bun.spawnSync([process.execPath, import.meta.path, "--worker", shardFile], {
        stdout: "pipe",
        stderr: "pipe",
      });
      if (child.exitCode !== 0) {
        console.error(`❌ worker ${i} failed: ${child.stderr.toString()}`);
        return 1;
      }
      results.push(JSON.parse(child.stdout.toString()) as WorkerResult);
    }

    const report = mergeFederation(results, ids);
    if (report.duplicates.length || report.missing.length || report.unknown.length) {
      console.error(
        `❌ federation mismatch — duplicates: ${report.duplicates.join(", ") || "none"}; ` +
          `missing: ${report.missing.join(", ") || "none"}; unknown: ${report.unknown.join(", ") || "none"}`,
      );
      return 1;
    }
    const passed = report.verdicts.filter((verdict) => verdict.passed).length;
    const summary = {
      workers: shards.length,
      samples: report.verdicts.length,
      passed,
      passRate: report.verdicts.length === 0 ? 0 : passed / report.verdicts.length,
      verdicts: report.verdicts,
    };
    if (values.json) console.log(JSON.stringify(summary, null, 2));
    else {
      console.log(`Federation complete: ${summary.workers} workers · ${summary.samples} samples`);
      console.log(`Pass rate: ${(summary.passRate * 100).toFixed(1)}% (${passed}/${summary.samples})`);
    }
    return 0;
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
}

if (import.meta.main) process.exit(main());
