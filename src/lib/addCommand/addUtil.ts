import fs from "fs-extra";
import path from "node:path";
import chalk from "chalk";
import logger from "../logger";
import getConfig from "../getConfig";
import getPackageRoot from "../getPackageRoot";
import findRegistryItem, { getRegistryItemTargetName } from "../findRegistryItem";
import type { RegistryItem } from "../findRegistryItem";
import askForUtilsFolderPath from "../initCommand/askForUtilsFolderPath";
import handleDependencies from "../handleDependencies";
import { hasItemBeenInstalled, markItemAsInstalled } from "../handleDependencies/dependencyInstallState";
import type { CopyResult } from "../../types";

export default async function addUtil(utilName: string): Promise<void> {
  const util = findRegistryItem("util", utilName);
  if (!util) {
    logger.error("Invalid utility name, to get a list of valid utilities use the 'list' command");
    return;
  }
  if (hasItemBeenInstalled(util.name, "util")) {
    logger.alert(`Utility ${chalk.underline(util.name)} is already installed. Skipping.`);
    return;
  }

  const result = await copyUtilityFile(util);
  if (result.status === "failed") return;

  markItemAsInstalled(result.name, "util");
  await handleDependencies(result.name, "util");
}

async function copyUtilityFile(util: RegistryItem): Promise<CopyResult> {
  const utilsDirectory = path.join(getPackageRoot(), "utils");
  if (!fs.existsSync(utilsDirectory)) {
    logger.error("Couldn't find utils folder in installation, perhaps flicker-ui wasn't properly installed?");
    return { status: "failed" };
  }

  let utilsFolderPath = getConfig()?.utilsFolderPath;

  if (!utilsFolderPath) {
    await askForUtilsFolderPath();
    utilsFolderPath = getConfig()?.utilsFolderPath;
  }

  if (!utilsFolderPath) {
    logger.error("Couldn't find utils folder path in config file. \n Try re-running 'flicker-ui init'");
    return { status: "failed" };
  }

  const target = path.join(utilsFolderPath, getRegistryItemTargetName(util));
  if (fs.existsSync(target)) {
    logger.alert(`Utility ${chalk.underline(util.name)} already exists. Skipping copy.`);
    return { status: "skipped", name: util.name };
  }

  fs.copySync(util.sourcePath, target, { overwrite: false, errorOnExist: true });
  logger.success(`Successfully installed the ${chalk.underline(util.name)} utility`);
  return { status: "copied", name: util.name };
}
