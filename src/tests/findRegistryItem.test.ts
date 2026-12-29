// @ts-ignore
import { expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  findRegistryItemInDirectory,
  getRegistryItemTargetName,
} from "../lib/findRegistryItem";

test("finds source files and directories for every registry category", () => {
  const sourceDirectory = mkdtempSync(path.join(os.tmpdir(), "flicker-registry-"));

  try {
    writeFileSync(path.join(sourceDirectory, "button.tsx"), "export {};");
    writeFileSync(path.join(sourceDirectory, "useSession.ts"), "export {};");
    writeFileSync(path.join(sourceDirectory, "utils.js"), "export {};");
    mkdirSync(path.join(sourceDirectory, "button-group"));
    mkdirSync(path.join(sourceDirectory, "session-tools"));
    mkdirSync(path.join(sourceDirectory, "date-utils"));

    const componentFile = findRegistryItemInDirectory("component", "button.tsx", sourceDirectory);
    const hookFile = findRegistryItemInDirectory("hook", "useSession.ts", sourceDirectory);
    const utilFile = findRegistryItemInDirectory("util", "utils.js", sourceDirectory);
    const componentDirectory = findRegistryItemInDirectory("component", "button-group", sourceDirectory);
    const hookDirectory = findRegistryItemInDirectory("hook", "session-tools", sourceDirectory);
    const utilDirectory = findRegistryItemInDirectory("util", "date-utils", sourceDirectory);

    expect(componentFile).toMatchObject({ name: "button", type: "file" });
    expect(getRegistryItemTargetName(componentFile!)).toBe("button.tsx");
    expect(hookFile).toMatchObject({ name: "useSession", type: "file" });
    expect(getRegistryItemTargetName(hookFile!)).toBe("useSession.ts");
    expect(utilFile).toMatchObject({ name: "utils", type: "file" });
    expect(getRegistryItemTargetName(utilFile!)).toBe("utils.js");
    expect(componentDirectory).toMatchObject({ name: "button-group", type: "directory" });
    expect(getRegistryItemTargetName(componentDirectory!)).toBe("button-group");
    expect(hookDirectory).toMatchObject({ name: "session-tools", type: "directory" });
    expect(getRegistryItemTargetName(hookDirectory!)).toBe("session-tools");
    expect(utilDirectory).toMatchObject({ name: "date-utils", type: "directory" });
    expect(getRegistryItemTargetName(utilDirectory!)).toBe("date-utils");
  } finally {
    rmSync(sourceDirectory, { recursive: true, force: true });
  }
});

test("rejects a file and directory with the same registry name", () => {
  const sourceDirectory = mkdtempSync(path.join(os.tmpdir(), "flicker-registry-"));

  try {
    writeFileSync(path.join(sourceDirectory, "button.tsx"), "export {};");
    mkdirSync(path.join(sourceDirectory, "button"));

    expect(() => findRegistryItemInDirectory("component", "button", sourceDirectory)).toThrow(
      "Ambiguous component"
    );
  } finally {
    rmSync(sourceDirectory, { recursive: true, force: true });
  }
});

test("ignores files that are not supported source code", () => {
  const sourceDirectory = mkdtempSync(path.join(os.tmpdir(), "flicker-registry-"));

  try {
    writeFileSync(path.join(sourceDirectory, "README.md"), "Not a registry item.");

    expect(findRegistryItemInDirectory("util", "README", sourceDirectory)).toBeNull();
  } finally {
    rmSync(sourceDirectory, { recursive: true, force: true });
  }
});
