import chalk from "chalk";
import logger from "../logger";
import addUtil from "../addCommand/addUtil";
import askToInstallDependencies from "./askToInstallDependencies";

export default async function installUtilDependencies(utilNames: string[]) {
  if (!utilNames.length) return;

  const confirmed = await askToInstallDependencies(
    `Utilities "${chalk.underline(utilNames.join(", "))}" found to be used. Add them to the project?`,
  );
  if (!confirmed) return;

  for (const utilName of utilNames) {
    await addUtil(utilName);
  }
}
