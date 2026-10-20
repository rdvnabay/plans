// Fails the build when a NuGet package (direct or transitive) is vulnerable, or deprecated and not allowlisted.
// Usage: node .github/scripts/check-nuget-packages.mjs <solution-or-project>
import { execFileSync } from "node:child_process";

// Known deprecations with a planned exit. Remove an entry once the package is replaced.
const allowedDeprecations = new Map([
  ["xunit", "Legacy; migrate to xunit.v3"],
  ["xunit.assert", "Legacy; migrate to xunit.v3"],
  ["xunit.core", "Legacy; migrate to xunit.v3"],
  ["xunit.extensibility.core", "Legacy; migrate to xunit.v3"],
  ["xunit.extensibility.execution", "Legacy; migrate to xunit.v3"],
]);

const target = process.argv[2];
if (!target) {
  console.error("Usage: check-nuget-packages.mjs <solution-or-project>");
  process.exit(2);
}

function listPackages(kind) {
  const output = execFileSync(
    "dotnet",
    ["list", target, "package", `--${kind}`, "--include-transitive", "--format", "json"],
    { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }
  );
  const report = JSON.parse(output);
  if (report.problems?.length) {
    throw new Error(`dotnet list package --${kind} reported problems: ${JSON.stringify(report.problems)}`);
  }
  return (report.projects ?? []).flatMap(project =>
    (project.frameworks ?? []).flatMap(framework =>
      [...(framework.topLevelPackages ?? []), ...(framework.transitivePackages ?? [])].map(pkg => ({
        project: project.path.split("/").pop(),
        ...pkg,
      }))
    )
  );
}

const failures = [];

for (const pkg of listPackages("vulnerable")) {
  const advisories = (pkg.vulnerabilities ?? []).map(v => `${v.severity} ${v.advisoryurl}`).join(", ");
  failures.push(`vulnerable: ${pkg.id} ${pkg.resolvedVersion} in ${pkg.project} (${advisories})`);
}

for (const pkg of listPackages("deprecated")) {
  const reasons = (pkg.deprecationReasons ?? []).join(", ");
  if (allowedDeprecations.has(pkg.id)) {
    console.log(
      `allowed deprecated: ${pkg.id} ${pkg.resolvedVersion} (${reasons}) - ${allowedDeprecations.get(pkg.id)}`
    );
  } else {
    failures.push(`deprecated: ${pkg.id} ${pkg.resolvedVersion} in ${pkg.project} (${reasons})`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("No vulnerable or unapproved deprecated NuGet packages.");
