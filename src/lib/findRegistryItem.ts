import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import getPackageRoot from "./getPackageRoot";
import stripFileExtension from "./stripFileExtension";

export type RegistryItemType = "component" | "hook" | "util";

export type RegistryItem = {
  name: string;
  sourcePath: string;
};

const sourceFolderByType = {
  component: "components",
  hook: "hooks",
  util: "utils",
} as const;

/** 
  Finds the registry (a.k.a where the source for a specific component/hook/util is stored)
  inside the package installation folder and returns relevant information.
  */
export default function findRegistryItem(type: RegistryItemType, name: string): RegistryItem | null {
  const sourceDirectory = path.join(getPackageRoot(), sourceFolderByType[type]);
  if (!existsSync(sourceDirectory)) return null;

  const requestedName = stripFileExtension(name).toLowerCase();
  const files = readdirSync(sourceDirectory, { withFileTypes: true });
  const match = files.find((entry) => {
    if (type === "component") return entry.isDirectory() && entry.name.toLowerCase() === requestedName;

    return entry.isFile() && stripFileExtension(entry.name).toLowerCase() === requestedName;
  });

  if (!match) return null;

  return {
    name: type === "component" ? match.name : stripFileExtension(match.name),
    sourcePath: path.join(sourceDirectory, match.name),
  };
}
