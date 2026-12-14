import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// No advisory exceptions. The former picomatch advisory was withdrawn upstream.
export function evaluate(report) {
  if (
    report.auditReportVersion !== 2 ||
    report.error ||
    !report.vulnerabilities ||
    typeof report.vulnerabilities !== "object" ||
    Array.isArray(report.vulnerabilities)
  ) {
    throw new Error("Unrecognised or incomplete npm audit response");
  }
  const blocked = [];
  for (const [name, item] of Object.entries(report.vulnerabilities)) {
    if (
      !["info", "low", "moderate", "high", "critical"].includes(item?.severity)
    )
      throw new Error(`Unrecognised severity for ${name}`);
    if (["moderate", "high", "critical"].includes(item.severity))
      blocked.push(name);
  }
  return { blocked };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const audit = spawnSync("npm audit --json", {
    shell: true,
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  });
  if (audit.error || ![0, 1].includes(audit.status))
    throw new Error("npm audit failed to run");
  const report = JSON.parse(audit.stdout),
    result = evaluate(report);
  mkdirSync("artifacts/security", { recursive: true });
  writeFileSync(
    "artifacts/security/npm-audit.json",
    JSON.stringify({ report, evaluation: result }, null, 2) + "\n",
  );
  console.log(JSON.stringify(result, null, 2));
  if (result.blocked.length) process.exitCode = 1;
}
