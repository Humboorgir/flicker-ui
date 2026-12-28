import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import findRegistryItem from "../findRegistryItem";
import type { RegistryItemType } from "../findRegistryItem";
import parseCodeDependencies from "./parseCodeDependencies";
import type { CodeDependencies } from "./parseCodeDependencies";

const sourceExtensions = new Set([".ts", ".tsx", ".js", ".jsx"]);

export default function parseDependencies(name: string, type: RegistryItemType): CodeDependencies {
  const item = findRegistryItem(type, name);
  if (!item) return noDependencies();

  return listSourceFiles(item.sourcePath)
    .map((file) => parseCodeDependencies(readFileSync(file, "utf-8")))
    .reduce(mergeDependencies, noDependencies());
}

function listSourceFiles(sourcePath: string): string[] {
  if (statSync(sourcePath).isFile()) return isSourceFile(sourcePath) ? [sourcePath] : [];

  const files: string[] = [];

  for (const entry of readdirSync(sourcePath, { withFileTypes: true })) {
    const entryPath = path.join(sourcePath, entry.name);

    if (entry.isDirectory()) {
      files.push(...listSourceFiles(entryPath));
      continue;
    }

    if (entry.isFile() && isSourceFile(entryPath)) files.push(entryPath);
  }

  return files;
}

function isSourceFile(filePath: string) {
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
