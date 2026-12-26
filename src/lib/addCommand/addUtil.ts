import fs from "fs-extra";
import path from "node:path";
import chalk from "chalk";

import logger from "../../lib/logger";
import getConfig from "../../lib/getConfig";
import handleDependencies from "../../lib/handleDependencies";
import getDirname from "../../lib/getDirname";
import askForUtilsFolderPath from "../initCommand/askForUtilsFolderPath";
import stripFileExtension from "../stripFileExtension";

export default async function addUtil(utilName: string) {
  const __dirname = getDirname();
  const packageFolder = fs.readdirSync(path.join(__dirname, ".."));
  const { utilsFolderPath } = getConfig();

  if (!utilsFolderPath) await askForUtilsFolderPath();

  if (!packageFolder.includes("lib")) {
    logger.error("Couldn't find utils folder in installation, perhaps flicker-ui wasn't properly installed?");
  }

  // To handle case sensitivity, we find the util's file in the lib folder
  // and then use its file name to perform further operations
  const sourceFolder = fs.readdirSync(path.join(__dirname, "..", "lib"));
  const sourceFile = sourceFolder.find((file) => {
    const fileName = stripFileExtension(file);
    return fileName.toLowerCase() == utilName.toLowerCase();
  });

  if (!sourceFile)
    return logger.error("Invalid utility name, to get a list of valid utilities use the 'list' command");

  const sourceFileName = stripFileExtension(sourceFile);
  const source = path.join(__dirname, "..", "lib", `${sourceFileName}.ts`);
  const target = `${utilsFolderPath}/${sourceFileName}.ts`;

  const utilAlreadyExists = fs.existsSync(target);
  if (utilAlreadyExists)
    return logger.error(
      `Failed to copy utility,\n utility ${chalk.underline(sourceFileName)} already exists in your project`
    );

  fs.copySync(source, target, { overwrite: false, errorOnExist: true });
  // TODO: implement this
  // await handleDependencies(sourceFile, "utility");
  logger.success(`Successfully installed the ${chalk.underline(sourceFileName)} hook`);
}
