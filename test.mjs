import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { run } from "./index.mjs";
test("behavior 1", async () =>
  assert.deepEqual(await run({ text: "name,age\nAli,12\nVali,\nX" }), {
    headers: ["name", "age"],
    rows: 3,
    duplicateHeaders: [],
    emptyCells: [0, 2],
    issues: [{ row: 4, expected: 2, actual: 1 }],
  }));
test("behavior 2", async () =>
  assert.deepEqual(await run({ text: 'a,a\r\n"x,y","a""b"\r\n' }), {
    headers: ["a", "a"],
    rows: 1,
    duplicateHeaders: ["a"],
    emptyCells: [0, 0],
    issues: [],
  }));
test("behavior 3", async () =>
  assert.deepEqual(await run({ text: "" }), {
    headers: [],
    rows: 0,
    duplicateHeaders: [],
    emptyCells: [],
    issues: [],
  }));
test("invalid input 1", async () =>
  assert.rejects(async () => run({ text: 'a\n"bad' })));
test("invalid input 2", async () =>
  assert.rejects(async () => run({ text: 'a\n"x"z' })));
test("CLI uses stdin and returns JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input: '{"text":"name,age\\nAli,12\\nVali,\\nX"}',
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), {
    headers: ["name", "age"],
    rows: 3,
    duplicateHeaders: [],
    emptyCells: [0, 2],
    issues: [{ row: 4, expected: 2, actual: 1 }],
  });
});
test("CLI rejects malformed JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input: "{",
    encoding: "utf8",
  });
  assert.equal(r.status, 1);
  assert.ok(r.stderr.length > 0);
});

test("library preserves the caller input", async () => {
  const input = JSON.parse('{"text":"name,age\\nAli,12\\nVali,\\nX"}');
  const copy = structuredClone(input);
  await run(input);
  assert.deepEqual(input, copy);
});
test("CLI accepts a JSON file path", () => {
  const r = spawnSync(process.execPath, ["cli.mjs", "example.json"], {
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotThrow(() => JSON.parse(r.stdout));
});
test("CLI reports unreadable input files", () => {
  const r = spawnSync(
    process.execPath,
    ["cli.mjs", "__missing_input_file__.json"],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
  assert.ok(r.stderr.length > 0);
});

test("quoted newlines stay inside one CSV field", () =>
  assert.deepEqual(run({ text: 'a,b\n"one\ntwo",x\n' }), {
    headers: ["a", "b"],
    rows: 1,
    duplicateHeaders: [],
    emptyCells: [0, 0],
    issues: [],
  }));
