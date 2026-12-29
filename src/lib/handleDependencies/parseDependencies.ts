import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import findRegistryItem from "../findRegistryItem";
import type { RegistryItemType } from "../findRegistryItem";
import parseCodeDependencies from "./parseCodeDependencies";
import type { CodeDependencies } from "./parseCodeDependencies";

/** Takes a registry item and reads all its source code 
 (even if there are multiple files) and uses parseCodeDependencies 
  to parse them. */
export default function parseDependencies(name: string, type: RegistryItemType): CodeDependencies {
  const item = findRegistryItem(type, name);
  if (!item) return noDependencies();

  const filesToBeParsed = getListOfSourceFilesInsidePath(item.sourcePath);
  const parsedDependencies = filesToBeParsed
    .map((file) => parseCodeDependencies(readFileSync(file, "utf-8")))
    .reduce(mergeDependencies, noDependencies());

  // Check if the parsed dependencies actually exist:
  return {
    componentDependencies: removeNonExistentItems("component", parsedDependencies.componentDependencies),
    hookDependencies: removeNonExistentItems("hook", parsedDependencies.hookDependencies),
    utilDependencies: removeNonExistentItems("util", parsedDependencies.utilDependencies),
    npmDependencies: parsedDependencies.npmDependencies,
  };
}
// Takes a RegistryItem type, and a list of registry items.
// Checks the installation folder, removes registry items that do not exist.
function removeNonExistentItems(type: RegistryItemType, names: string[]) {
  const registeredNames = new Set<string>();

  for (const name of names) {
    const item = findRegistryItem(type, name);
    if (item) registeredNames.add(item.name);
  }

  return [...registeredNames];
}

function getListOfSourceFilesInsidePath(sourcePath: string): string[] {
  const isSourceAFile = statSync(sourcePath).isFile();
  if (isSourceAFile) return isSourceFileSupported(sourcePath) ? [sourcePath] : [];

  const filesToParse: string[] = [];

  for (const entry of readdirSync(sourcePath, { withFileTypes: true })) {
    const entryPath = path.join(sourcePath, entry.name);

    // inside the directory, if there is another directory, repeat the steps.
    if (entry.isDirectory()) {
      filesToParse.push(...getListOfSourceFilesInsidePath(entryPath));
      continue;
    }

    // if we've reached a file:
    if (entry.isFile() && isSourceFileSupported(entryPath)) filesToParse.push(entryPath);
  }

  return filesToParse;
}

const sourceExtensions = new Set([".ts", ".tsx", ".js", ".jsx"]);

function isSourceFileSupported(filePath: string) {
  return sourceExtensions.has(path.extname(filePath));
}

function noDependencies(): CodeDependencies {
  return {
    npmDependencies: [],
    hookDependencies: [],
    utilDependencies: [],
    componentDependencies: [],
  };
}

function mergeDependencies(total: CodeDependencies, next: CodeDependencies): CodeDependencies {
  return {
    npmDependencies: mergeNames(total.npmDependencies, next.npmDependencies),
    hookDependencies: mergeNames(total.hookDependencies, next.hookDependencies),
    utilDependencies: mergeNames(total.utilDependencies, next.utilDependencies),
    componentDependencies: mergeNames(total.componentDependencies, next.componentDependencies),
  };
}

function mergeNames(first: string[], second: string[]) {
  return [...new Set([...first, ...second])];
}
