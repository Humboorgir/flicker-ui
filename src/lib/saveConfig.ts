import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import logger from "./logger";

type RequireAtLeastOne<T> = {
  [K in keyof T]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<keyof T, K>>>;
}[keyof T];

// Atleast one of the following properties HAVE to be specified.
// Running the function with an empty config object would be pointless.
export type Config = RequireAtLeastOne<{
  componentsFolderPath: string;
  hooksFolderPath: string;
  utilsFolderPath: string;
  preferredPackageManager: "npm" | "bun" | "yarn" | "pnpm";
  version: number;
  components: string[];
  hooks: string[];
  utils: string[];
}>;

function saveConfig(specifiedConfig: Config) {
  const hasValueToSave = Object.values(specifiedConfig).some((value) => value);
  // return; if an empty "specifiedConfig" is provided
  if (!hasValueToSave) return;

  const userDirectories = readdirSync("./");

  // If config already exists, we will merge the old config with the new one
  const configAlreadyExists = userDirectories.includes("flicker-config.json");

  const currentConfig = configAlreadyExists
    ? JSON.parse(readFileSync("flicker-config.json", { encoding: "utf-8" }))
    : null;

  const configValues = { ...currentConfig, ...specifiedConfig };
  const { version, components, hooks, utils, ...projectSettings } = configValues;
  const configToBeSaved = {
    ...projectSettings,
    version: version ?? 1,
    components: components ?? [],
    hooks: hooks ?? [],
    utils: utils ?? [],
  };

  const configToBeSavedString = JSON.stringify(configToBeSaved);

  try {
    writeFileSync("flicker-config.json", configToBeSavedString, "utf8");

    return { ok: true };
  } catch (err) {
    logger.error(`Something went wrong whilst attempting to save config!\n Error: ${JSON.stringify(err)}`);
    return { ok: false };
  }
}

export default saveConfig;
