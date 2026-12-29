// @ts-ignore
import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  hasDependencyBeenInstalled,
  markDependencyAsInstalled,
} from "../lib/handleDependencies/dependencyInstallState";

test("records installed items in Flicker UI config without replacing project settings", () => {
  const originalWorkingDirectory = process.cwd();
  const temporaryDirectory = mkdtempSync(path.join(os.tmpdir(), "flicker-ui-config-"));
  const configPath = path.join(temporaryDirectory, "flicker-config.json");

  try {
    writeFileSync(
      configPath,
      JSON.stringify({
        componentsFolderPath: "./src/components/ui",
        hooksFolderPath: "./src/hooks",
        preferredPackageManager: "npm",
      })
    );
    process.chdir(temporaryDirectory);

    expect(hasDependencyBeenInstalled("button", "component")).toBe(false);

    markDependencyAsInstalled("Button", "component");
    markDependencyAsInstalled("button", "component");
    markDependencyAsInstalled("useClickOutside", "hook");
    markDependencyAsInstalled("utils", "util");

    expect(hasDependencyBeenInstalled("button", "component")).toBe(true);

    const config = JSON.parse(readFileSync(configPath, "utf-8"));
    expect(config).toEqual({
      version: 1,
      componentsFolderPath: "./src/components/ui",
      hooksFolderPath: "./src/hooks",
      preferredPackageManager: "npm",
      components: ["Button"],
      hooks: ["useClickOutside"],
      utils: ["utils"],
    });
  } finally {
    process.chdir(originalWorkingDirectory);
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});
