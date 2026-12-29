export type CodeDependencies = {
  npmDependencies: string[];
  hookDependencies: string[];
  utilDependencies: string[];
  componentDependencies: string[];
};

// Note: using an AST is the industry standard for this use case.
// However to reduce bundle size, I've decided to build a custom parser.
// This is far faster and more size-efficient than an AST.
// I might switch to an AST if the current parser doesn't meet our needs,
// So far, it has done great.

export default function parseCodeDependencies(code: string): CodeDependencies {
  const npmDependencies = new Set<string>();
  const hookDependencies = new Set<string>();
  const utilDependencies = new Set<string>();
  const componentDependencies = new Set<string>();

  for (const source of readImportSources(code)) {
    if (source.startsWith("@/hooks/")) {
      hookDependencies.add(filenameFrom(source));
    } else if (source.startsWith("@/components/ui/")) {
      componentDependencies.add(componentNameFrom(source));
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
  const codeWithoutComments = stripComments(code);
  const importFromPattern =
    /(?:^|[\r\n;])\s*(?:import|export)\s+(?!['"(])(?:(?![\r\n;]\s*(?:import|export)\b)[\s\S])*?\sfrom\s+['"]([^'"]+)['"]/g;
  const sideEffectImportPattern = /(?:^|[\r\n;])\s*import\s*['"]([^'"]+)['"]/g;
  const dynamicImportPattern = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  const matches: { index: number; source: string }[] = [];

  addMatchedSources(matches, codeWithoutComments, importFromPattern);
  addMatchedSources(matches, codeWithoutComments, sideEffectImportPattern);
  addMatchedSources(matches, codeWithoutComments, dynamicImportPattern);

  return matches.sort((first, second) => first.index - second.index).map(({ source }) => source);
}

function addMatchedSources(matches: { index: number; source: string }[], code: string, pattern: RegExp) {
  for (const match of code.matchAll(pattern)) {
    const source = match[1];
    if (source && match.index !== undefined) matches.push({ index: match.index, source });
  }
}

function stripComments(code: string) {
  let result = "";
  let quote: "'" | '"' | "`" | null = null;
  let isEscaped = false;
  let index = 0;

  while (index < code.length) {
    const character = code[index];
    const nextCharacter = code[index + 1];

    if (quote) {
      result += character;
      if (isEscaped) isEscaped = false;
      else if (character === "\\") isEscaped = true;
      else if (character === quote) quote = null;
      index += 1;
      continue;
    }

    if (character === "'" || character === '"' || character === "`") {
      quote = character;
      result += character;
      index += 1;
      continue;
    }

    if (character === "/" && nextCharacter === "/") {
      result += "  ";
      index += 2;
      while (index < code.length && code[index] !== "\n" && code[index] !== "\r") {
        result += " ";
        index += 1;
      }
      continue;
    }

    if (character === "/" && nextCharacter === "*") {
      result += "  ";
      index += 2;
      while (index < code.length && !(code[index] === "*" && code[index + 1] === "/")) {
        const commentCharacter = code[index];
        result += commentCharacter === "\n" || commentCharacter === "\r" ? commentCharacter : " ";
        index += 1;
      }
      if (index < code.length) {
        result += "  ";
        index += 2;
      }
      continue;
    }

    result += character;
    index += 1;
  }

  return result;
}

function isLocalPath(source: string) {
  return source.startsWith("./") || source.startsWith("../") || source.startsWith("@/");
}

function filenameFrom(source: string) {
  const parts = source.split("/");
  const lastPart = parts[parts.length - 1] ?? source;

  return lastPart.replace(/\.(?:tsx?|jsx?)$/i, "");
}

function componentNameFrom(source: string) {
  const componentPath = source.slice("@/components/ui/".length);
  return filenameFrom(componentPath.split("/")[0] ?? componentPath);
}

function npmPackageNameFrom(source: string) {
  const parts = source.split("/");
  const scope = parts[0];
  const packageName = parts[1];

  if (source.startsWith("@") && scope && packageName) return `${scope}/${packageName}`;

  return scope ?? source;
}
