import { readFile } from "node:fs/promises";

const manifest = JSON.parse(await readFile(new URL("../../package.json", import.meta.url), "utf8"));
const uplugin = JSON.parse(await readFile(new URL("../../Gs2Bind.uplugin", import.meta.url), "utf8"));
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

if (manifest.name !== "io.gs2.ue5.bind") {
  throw new Error(`Expected package name io.gs2.ue5.bind, got ${String(manifest.name)}.`);
}

if (typeof manifest.version !== "string" || !versionPattern.test(manifest.version)) {
  throw new Error(
    `Package version must use the YYYY.M.PATCH numeric format, got ${String(manifest.version)}.`
  );
}

if (uplugin.VersionName !== manifest.version) {
  throw new Error(
    `Gs2Bind.uplugin VersionName (${String(uplugin.VersionName)}) must equal package.json version (${manifest.version}).`
  );
}

const dependencies = manifest.dependencies ?? {};
if (typeof dependencies["io.gs2.ue5.sdk"] !== "string") {
  throw new Error("package.json dependencies must declare io.gs2.ue5.sdk.");
}

for (const [packageName, packageVersion] of Object.entries(dependencies)) {
  if (packageName.startsWith("io.gs2.") && !versionPattern.test(String(packageVersion))) {
    throw new Error(
      `${packageName} must use an exact numeric version, got ${String(packageVersion)}.`
    );
  }
}

console.error(`Validated ${manifest.name}@${manifest.version} (Gs2Bind.uplugin VersionName aligned).`);
