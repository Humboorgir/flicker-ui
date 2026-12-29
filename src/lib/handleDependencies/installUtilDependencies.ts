import chalk from "chalk";
import addUtil from "../addCommand/addUtil";
import askToInstallDependencies from "./askToInstallDependencies";
import { hasDependencyBeenInstalled } from "./dependencyInstallState";

export default async function installUtilDependencies(utilNames: string[]) {
  const pendingUtils = utilNames.filter((name) => !hasDependencyBeenInstalled(name, "util"));
  if (!pendingUtils.length) return;

  const confirmed = await askToInstallDependencies(
    `Utilities "${chalk.underline(pendingUtils.join(", "))}" found to be used. Add them to the project?`
  );
  if (!confirmed) return;

  for (const utilName of pendingUtils) await addUtil(utilName);
}
