import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  mergeFederation,
  partitionSamples,
  type WorkerResult,
} from "../skills/agency-delivery/muse-qa-launch/scripts/federation-eval";

const sample = (id: string) => ({ sampleId: id, taskPrompt: "p", agentOutput: "o" });

describe("local evaluation federation", () => {
  test("partitions deterministically with no overlap or loss", () => {
    const samples = ["e", "a", "d", "b", "c"].map(sample);
    const shards = partitionSamples(samples, 2);
    expect(shards.map((shard) => shard.map((s) => s.sampleId))).toEqual([
      ["a", "c", "e"],
      ["b", "d"],
    ]);
    const flat = shards
      .flat()
      .map((s) => s.sampleId)
      .sort();
    expect(flat).toEqual(["a", "b", "c", "d", "e"]);
    expect(partitionSamples(samples, 99)).toHaveLength(samples.length);
  });

  test("merge detects duplicates and missing samples instead of silently passing", () => {
    const verdict = (id: string) => ({ sampleId: id, passed: true }) as WorkerResult["verdicts"][number];
    const report = mergeFederation(
      [
        { workerId: 0, verdicts: [verdict("a"), verdict("b")] },
        { workerId: 1, verdicts: [verdict("b")] },
      ],
      ["a", "b", "c"],
    );
    expect(report.duplicates).toEqual(["b"]);
    expect(report.missing).toEqual(["c"]);
    expect(report.verdicts).toHaveLength(2);
  });

  test("a two-worker run evaluates every golden sample exactly once", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "federation-test-"));
    try {
      const input = path.join(dir, "golden.json");
      fs.writeFileSync(
        input,
        JSON.stringify([
          { sampleId: "a", taskPrompt: "say a", agentOutput: "a" },
          { sampleId: "b", taskPrompt: "say b", agentOutput: "b" },
          { sampleId: "c", taskPrompt: "say c", agentOutput: "c" },
        ]),
      );
      const result = Bun.spawnSync(
        [
          process.execPath,
          "skills/agency-delivery/muse-qa-launch/scripts/federation-eval.ts",
          "--input",
          input,
          "--workers",
          "2",
          "--json",
        ],
        { stdout: "pipe", stderr: "pipe" },
      );
      expect(result.exitCode, result.stderr.toString()).toBe(0);
      const summary = JSON.parse(result.stdout.toString()) as { samples: number; workers: number; verdicts: unknown[] };
      expect(summary.samples).toBe(3);
      expect(summary.workers).toBe(2);
      expect(summary.verdicts).toHaveLength(3);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
