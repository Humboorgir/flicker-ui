import prompts from "prompts";
import logger, { loggerMessage } from "../logger";
import saveConfig from "../saveConfig";
import { readdirSync } from "node:fs";

export default async function askForUtilsFolderPath() {
  const userDirectories = readdirSync("./");
  const doesUserUseSrcDirectory = userDirectories.includes("src");

  if (userDirectories.includes("lib")) {
    const { confirm } = await prompts({
      type: "confirm",
      name: "confirm",
      message: loggerMessage.alert("Detected 'lib' folder at project root. Set as utils folder?"),
    });

    const utilsFolderPath = `./lib`;
    if (confirm) {
      saveConfig({ utilsFolderPath });
      return;
    }
  }

  if (doesUserUseSrcDirectory && readdirSync("./src").includes("lib")) {
    const { confirm } = await prompts({
      type: "confirm",
      name: "confirm",
      message: loggerMessage.alert("Detected 'lib' folder in src. Set as utils folder?"),
    });

    const utilsFolderPath = `./src/lib`;
    if (confirm) {
      saveConfig({ utilsFolderPath });
      return;
    }
  }

  // ask for utils folder, then validate and save it.
  // if invalid, repeat the function
  await getAndSaveUtilsFolder();

  async function getAndSaveUtilsFolder() {
    const placeholder = doesUserUseSrcDirectory ? "./src/lib" : "./lib";
    const { value } = await prompts({
      type: "text",
      name: "value",
      initial: placeholder,
      message: "Enter the path to your utils folder",
    });

    try {
      readdirSync(value);
    } catch (e) {
      logger.error(`Couldn't find a folder at ${value}, try again!`);
      // ask again
      return getAndSaveUtilsFolder();
    }

    saveConfig({ utilsFolderPath: value });
  }
}
