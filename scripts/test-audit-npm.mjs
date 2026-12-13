import test from "node:test";
import assert from "node:assert/strict";
import { evaluate } from "./audit-npm.mjs";
test("a clean audit needs no exception", () =>
  assert.deepEqual(
    evaluate({ auditReportVersion: 2, vulnerabilities: {} }).blocked,
    [],
  ));
test("all moderate/high/critical findings block, including former build-only exceptions", () => {
  assert.deepEqual(
    evaluate({
      auditReportVersion: 2,
      vulnerabilities: {
        picomatch: { severity: "high" },
        runtime: { severity: "critical" },
        other: { severity: "moderate" },
        notice: { severity: "low" },
      },
    }).blocked,
    ["picomatch", "runtime", "other"],
  );
});
test("audit errors, invalid severities and changed schemas fail closed", () => {
  for (const report of [
    { error: {} },
    { auditReportVersion: 3, vulnerabilities: {} },
    { auditReportVersion: 2, vulnerabilities: [] },
    { auditReportVersion: 2, vulnerabilities: { a: { severity: "unknown" } } },
  ])
    assert.throws(() => evaluate(report));
});
