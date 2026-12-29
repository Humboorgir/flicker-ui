import fs from "fs-extra";
import path from "node:path";
import chalk from "chalk";
import logger from "../logger";
import getConfig from "../getConfig";
import findRegistryItem, { getRegistryItemTargetName } from "../findRegistryItem";
import handleDependencies from "../handleDependencies";
import {
  hasItemBeenInstalled,
  markItemAsInstalled,
} from "../handleDependencies/dependencyInstallState";
import type { RegistryItem } from "../findRegistryItem";
import type { CopyResult } from "../../types";

export default async function addComponent(componentName: string): Promise<void> {
  const component = findRegistryItem("component", componentName);
  if (!component) {
    logger.error("Invalid component name, to get a list of valid components use the 'list' command");
    return;
  }
  if (hasItemBeenInstalled(component.name, "component")) {
    logger.alert(`Component ${chalk.underline(component.name)} is already installed. Skipping.`);
    return;
  }

  const result = copyComponentFiles(component);
  if (result.status === "failed") return;

  markItemAsInstalled(component.name, "component");
  await handleDependencies(component.name, "component");
}

function copyComponentFiles(component: RegistryItem): CopyResult {
  const componentsFolderPath = getConfig()?.componentsFolderPath;

  if (!componentsFolderPath) {
    logger.error("Couldn't find components folder path in config file. \n Try re-running 'flicker-ui init'");
    return { status: "failed" };
  }

  const target = path.join(componentsFolderPath, getRegistryItemTargetName(component));
  if (fs.existsSync(target)) {
    logger.alert(`Component ${chalk.underline(component.name)} already exists. Skipping copy.`);
    return { status: "skipped", name: component.name };
  }

  fs.copySync(component.sourcePath, target, { overwrite: false, errorOnExist: true });
  logger.success(`Successfully installed the ${chalk.underline(component.name)} component`);
  return { status: "copied", name: component.name };
}
