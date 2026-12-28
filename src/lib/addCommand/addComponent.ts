import fs from "fs-extra";
import path from "node:path";
import chalk from "chalk";
import logger from "../logger";
import getConfig from "../getConfig";
import findRegistryItem from "../findRegistryItem";
import type { CopyResult } from "../../types";

export default function addComponent(componentName: string): CopyResult {
  const componentsFolderPath = getConfig()?.componentsFolderPath;

  if (!componentsFolderPath) {
    logger.error("Couldn't find components folder path in config file. \n Try re-running 'flicker-ui init'");
    return { status: "failed" };
  }

  const component = findRegistryItem("component", componentName);
  if (!component) {
    logger.error("Invalid component name, to get a list of valid components use the 'components' command");
    return { status: "failed" };
  }

  const target = path.join(componentsFolderPath, component.name);
  if (fs.existsSync(target)) {
    logger.alert(`Component ${chalk.underline(component.name)} already exists. Skipping copy.`);
    return { status: "skipped", name: component.name };
  }

  fs.copySync(component.sourcePath, target, { overwrite: false, errorOnExist: true });
  logger.success(`Successfully installed the ${chalk.underline(component.name)} component`);
  return { status: "copied", name: component.name };
}
