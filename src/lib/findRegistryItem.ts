import { existsSync, readdirSync } from "node:fs";
import type { Dirent } from "node:fs";
import path from "node:path";
import getPackageRoot from "./getPackageRoot";
import stripFileExtension from "./stripFileExtension";

export type RegistryItemType = "component" | "hook" | "util";

export type RegistryItem = {
  name: string;
  sourcePath: string;
  type: "file" | "directory";
};

const sourceFolderByType: Record<RegistryItemType, string> = {
  component: "components",
  hook: "hooks",
  util: "utils",
};

/** 
  Finds the registry (a.k.a where the source for a specific component/hook/util is stored)
  inside the package installation folder and returns relevant information.
  */
export default function findRegistryItem(type: RegistryItemType, name: string): RegistryItem | null {
  const sourceDirectory = path.join(getPackageRoot(), sourceFolderByType[type]);
  if (!existsSync(sourceDirectory)) return null;

  return findRegistryItemInDirectory(type, name, sourceDirectory);
}

export function findRegistryItemInDirectory(
  type: RegistryItemType,
  name: string,
  sourceDirectory: string,
): RegistryItem | null {
  const targetRegistryNames = [name.toLowerCase(), getFileOrDirectoryName(name).toLowerCase()];
  const matches = readdirSync(sourceDirectory, { withFileTypes: true }).flatMap((entry) => {
    const itemType = getRegistryItemType(entry);
    if (!itemType) return [];

    const registryName = itemType === "file" ? stripFileExtension(entry.name) : entry.name;
    const matchesRequestedName = [entry.name, registryName].some((candidate) =>
      targetRegistryNames.includes(candidate.toLowerCase()),
    );
    if (!matchesRequestedName) return [];

    return [
      {
        name: registryName,
        sourcePath: path.join(sourceDirectory, entry.name),
        type: itemType,
      },
    ];
  });

  if (matches.length > 1) {
    const matchingNames = matches.map((item) => path.basename(item.sourcePath)).join(", ");
    throw new Error(
      `Ambiguous ${type} "${name}" in registry: ${matchingNames}. Rename the file or directory so each item has a unique name.`,
    );
  }

  return matches[0] ?? null;
}

export function getRegistryItemTargetName(item: RegistryItem) {
  return item.type === "file" ? path.basename(item.sourcePath) : item.name;
}

const supportedSourceExtensions = new Set([".ts", ".tsx", ".js", ".jsx"]);

function getFileOrDirectoryName(name: string) {
  return supportedSourceExtensions.has(path.extname(name).toLowerCase()) ? stripFileExtension(name) : name;
}

function getRegistryItemType(entry: Dirent): RegistryItem["type"] | null {
  if (entry.isDirectory()) return "directory";
  if (entry.isFile() && supportedSourceExtensions.has(path.extname(entry.name).toLowerCase())) return "file";

  return null;
}
