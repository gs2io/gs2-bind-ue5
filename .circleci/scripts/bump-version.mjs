import { readFile, writeFile } from "node:fs/promises";

import { nextReleaseVersion } from "./release-version.mjs";

const manifestUrl = new URL("../../package.json", import.meta.url);
const upluginUrl = new URL("../../Gs2Bind.uplugin", import.meta.url);

const manifestContent = await readFile(manifestUrl, "utf8");
const upluginContent = await readFile(upluginUrl, "utf8");
const manifest = JSON.parse(manifestContent);
const uplugin = JSON.parse(upluginContent);

const currentVersion = manifest.version;
if (typeof currentVersion !== "string") {
  throw new Error("Package version must be a string.");
}
if (uplugin.VersionName !== currentVersion) {
  throw new Error(
    `Gs2Bind.uplugin VersionName (${String(uplugin.VersionName)}) does not match package.json version (${currentVersion}).`
  );
}

const nextVersion = nextReleaseVersion(currentVersion);
const pkgToken = `"version": "${currentVersion}"`;
const upluginToken = `"VersionName": "${currentVersion}"`;

if (manifestContent.split(pkgToken).length - 1 !== 1) {
  throw new Error("Expected exactly one package version token in package.json.");
}
if (upluginContent.split(upluginToken).length - 1 !== 1) {
  throw new Error("Expected exactly one VersionName token in Gs2Bind.uplugin.");
}

if (!process.argv.includes("--dry-run")) {
  await writeFile(manifestUrl, manifestContent.replace(pkgToken, `"version": "${nextVersion}"`), "utf8");
  await writeFile(
    upluginUrl,
    upluginContent.replace(upluginToken, `"VersionName": "${nextVersion}"`),
    "utf8"
  );
}

console.log(`${currentVersion} -> ${nextVersion}`);
