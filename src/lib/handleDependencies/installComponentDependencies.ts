import chalk from "chalk";
import logger from "../logger";
import copyComponent from "../addCommand/addComponent";
import askToInstallDependencies from "./askToInstallDependencies";

export default async function installComponentDependencies(componentNames: string[]) {
  if (!componentNames.length) return;

  const confirmed = await askToInstallDependencies(
    `Component(s) "${chalk.underline(componentNames.join(", "))}" found to be used. Add them to the project?`,
  );
  if (!confirmed) return;

  for (const componentName of componentNames) {
    const result = copyComponent(componentName);
    if (result.status !== "copied") continue;

    logger.success(`Successfully installed the ${chalk.underline(result.name)} component`);
  }
}
