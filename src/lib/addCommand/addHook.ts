import fs from "fs-extra";
import path from "node:path";
import chalk from "chalk";
import logger from "../logger";
import getConfig from "../getConfig";
import findRegistryItem, { getRegistryItemTargetName } from "../findRegistryItem";
import type { RegistryItem } from "../findRegistryItem";
import askForHooksFolderPath from "../initCommand/askForHooksFolderPath";
import handleDependencies from "../handleDependencies";
import { hasItemBeenInstalled, markItemAsInstalled } from "../handleDependencies/dependencyInstallState";
import type { CopyResult } from "../../types";

export default async function addHook(hookName: string): Promise<void> {
  const hook = findRegistryItem("hook", hookName);
  if (!hook) {
    logger.error("Invalid hook name, to get a list of valid hooks use the 'list' command");
    return;
  }
  if (hasItemBeenInstalled(hook.name, "hook")) {
    logger.alert(`Hook ${chalk.underline(hook.name)} is already installed. Skipping.`);
    return;
  }

  const result = await copyHookFile(hook);
  if (result.status === "failed") return;

  markItemAsInstalled(result.name, "hook");
  await handleDependencies(result.name, "hook");
}

async function copyHookFile(hook: RegistryItem): Promise<CopyResult> {
  let hooksFolderPath = getConfig()?.hooksFolderPath;

  if (!hooksFolderPath) {
    await askForHooksFolderPath();
    hooksFolderPath = getConfig()?.hooksFolderPath;
  }

  if (!hooksFolderPath) {
    logger.error("Couldn't find hooks folder path in config file. \n Try re-running 'flicker-ui init'");
    return { status: "failed" };
  }

  const target = path.join(hooksFolderPath, getRegistryItemTargetName(hook));
  if (fs.existsSync(target)) {
    logger.alert(`Hook ${chalk.underline(hook.name)} already exists. Skipping copy.`);
    return { status: "skipped", name: hook.name };
  }

  fs.copySync(hook.sourcePath, target, { overwrite: false, errorOnExist: true });
  logger.success(`Successfully installed the ${chalk.underline(hook.name)} hook`);
  return { status: "copied", name: hook.name };
}
