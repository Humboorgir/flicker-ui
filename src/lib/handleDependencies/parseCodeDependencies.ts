export type CodeDependencies = {
  npmDependencies: string[];
  hookDependencies: string[];
  utilDependencies: string[];
  componentDependencies: string[];
};

export default function parseCodeDependencies(code: string): CodeDependencies {
  const npmDependencies = new Set<string>();
  const hookDependencies = new Set<string>();
  const utilDependencies = new Set<string>();
  const componentDependencies = new Set<string>();

  for (const source of readImportSources(code)) {
    if (source.startsWith("@/hooks/")) {
      hookDependencies.add(filenameFrom(source));
    } else if (source.startsWith("@/components/ui/")) {
      componentDependencies.add(filenameFrom(source));
    } else if (source.startsWith("@/lib/")) {
      utilDependencies.add(filenameFrom(source));
    } else if (isLocalPath(source)) {
      continue;
    } else {
      npmDependencies.add(npmPackageNameFrom(source));
    }
  }

  return {
    npmDependencies: [...npmDependencies],
    hookDependencies: [...hookDependencies],
    utilDependencies: [...utilDependencies],
    componentDependencies: [...componentDependencies],
  };
}

function readImportSources(code: string): string[] {
  const importSourcePattern = /(?:import|export)\s+[\s\S]*?\sfrom\s+['"]([^'"]+)['"]/g;
  const sources: string[] = [];

  for (const match of code.matchAll(importSourcePattern)) {
    const source = match[1];
    if (source) sources.push(source);
  }

  return sources;
}

function isLocalPath(source: string) {
  return source.startsWith("./") || source.startsWith("../") || source.startsWith("@/");
}

function filenameFrom(source: string) {
  const parts = source.split("/");
  const lastPart = parts[parts.length - 1] ?? source;

  return lastPart.replace(/\..+$/, "");
}

function npmPackageNameFrom(source: string) {
  const parts = source.split("/");
  const scope = parts[0];
  const packageName = parts[1];

  if (source.startsWith("@") && scope && packageName) return `${scope}/${packageName}`;

  return scope ?? source;
}
