import { existsSync, statSync } from "node:fs";
import path from "node:path";

export default function checkInstalledNPMPackages(packageNames: string[]): string[] {
  // Find project root (where package.json resides)
  let currentDir = process.cwd();
  let packageJsonPath: string;

  do {
    packageJsonPath = path.join(currentDir, "package.json");

    if (existsSync(packageJsonPath)) {
      // project root
      const nodeModulesPath = path.join(currentDir, "node_modules");

      // check if node_modules exists
      if (!existsSync(nodeModulesPath)) return [];

      // check each module
      return packageNames.filter((module) => {
        const modulePath = path.join(nodeModulesPath, ...module.split("/"));
        try {
          // directory exists, and is a directory (not a file)
          return statSync(modulePath).isDirectory();
        } catch (e) {
          return false;
        }
      });
    }

    currentDir = path.dirname(currentDir);
  } while (currentDir !== path.parse(currentDir).root);

  throw new Error("No package.json found in directory hierarchy");
}
