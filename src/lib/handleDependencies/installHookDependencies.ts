import chalk from "chalk";
import logger from "../logger";
import copyHook from "../addCommand/addHook";
import askToInstallDependencies from "./askToInstallDependencies";

export default async function installHookDependencies(hookNames: string[]) {
  if (!hookNames.length) return;

  const confirmed = await askToInstallDependencies(
    `Hook(s) "${chalk.underline(hookNames.join(", "))}" found to be used. Add them to the project?`,
  );
  if (!confirmed) return;

  for (const hookName of hookNames) {
    const result = await copyHook(hookName);
    if (result.status !== "copied") continue;

    logger.success(`Successfully installed the ${chalk.underline(result.name)} hook`);
  }
}
