import fs from "fs-extra";
import path from "node:path";
import chalk from "chalk";
import logger from "../logger";
import getConfig from "../getConfig";
import findRegistryItem from "../findRegistryItem";
import askForHooksFolderPath from "../initCommand/askForHooksFolderPath";
import type { CopyResult } from "../../types";

export default async function addHook(hookName: string): Promise<CopyResult> {
  let hooksFolderPath = getConfig()?.hooksFolderPath;

  if (!hooksFolderPath) {
    await askForHooksFolderPath();
    hooksFolderPath = getConfig()?.hooksFolderPath;
  }

  if (!hooksFolderPath) {
    logger.error("Couldn't find hooks folder path in config file. \n Try re-running 'flicker-ui init'");
    return { status: "failed" };
  }

  const hook = findRegistryItem("hook", hookName);
  if (!hook) {
    logger.error("Invalid hook name, to get a list of valid hooks use the 'list' command");
    return { status: "failed" };
  }

  const target = path.join(hooksFolderPath, path.basename(hook.sourcePath));
  if (fs.existsSync(target)) {
    logger.alert(`Hook ${chalk.underline(hook.name)} already exists. Skipping copy.`);
    return { status: "skipped", name: hook.name };
  }

  fs.copySync(hook.sourcePath, target, { overwrite: false, errorOnExist: true });
  logger.success(`Successfully installed the ${chalk.underline(hook.name)} hook`);
  return { status: "copied", name: hook.name };
}
