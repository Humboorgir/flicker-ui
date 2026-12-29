import getConfig from "../getConfig";
import type { RegistryItemType } from "../findRegistryItem";
import saveConfig from "../saveConfig";

type InstalledItemCategory = "components" | "hooks" | "utils";

const installedItemCategoryByType: Record<RegistryItemType, InstalledItemCategory> = {
  component: "components",
  hook: "hooks",
  util: "utils",
};

export function hasDependencyBeenInstalled(name: string, type: RegistryItemType) {
  const installedNames = getInstalledItemNames(type);
  return installedNames.some((installedName) => installedName.toLowerCase() === name.toLowerCase());
}

export function markDependencyAsInstalled(name: string, type: RegistryItemType) {
  const installedNames = getInstalledItemNames(type);
  const alreadyInstalled = installedNames.some(
    (installedName) => installedName.toLowerCase() === name.toLowerCase(),
  );
  if (alreadyInstalled) return;

  const updatedNames = [...installedNames, name];
  const saveResult =
    type === "component"
      ? saveConfig({ version: 1, components: updatedNames })
      : type === "hook"
        ? saveConfig({ version: 1, hooks: updatedNames })
        : saveConfig({ version: 1, utils: updatedNames });

  if (!saveResult?.ok) {
    throw new Error(`Unable to record installed ${type} "${name}" in Flicker UI config.`);
  }
}

/**
 Takes a type of registry item (component/hook/util) and returns all items 
 currently installed in said category.
 */
function getInstalledItemNames(type: RegistryItemType): string[] {
  const installedItemField = installedItemCategoryByType[type];
  const installedNames = getConfig()?.[installedItemField];

  if (installedNames === undefined) return [];
  if (!Array.isArray(installedNames) || !installedNames.every((name) => typeof name === "string")) {
    throw new Error(`Invalid "${installedItemField}" list in Flicker UI config.`);
  }

  return installedNames;
}
