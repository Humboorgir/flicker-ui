import ora from "ora";
import chalk from "chalk";
import { execa } from "execa";
import logger from "../logger";
import askForPreferredPackageManager from "../initCommand/askForPreferredPackageManager";
import checkInstalledNPMPackages from "./checkInstalledNPMPackages";
import askToInstallDependencies from "./askToInstallDependencies";
import getConfig from "../getConfig";

export default async function installNpmDependencies(npmDependencies: string[]) {
  if (!npmDependencies.length) return;

  const installedModules = checkInstalledNPMPackages(npmDependencies);
  const missingModules = npmDependencies.filter((dependency) => !installedModules.includes(dependency));

  if (installedModules.length)
    logger.alert(
      `The following dependencies are already installed:
${chalk.underline(installedModules.join(", "))}
${chalk.green("Skipping module installation.")}`,
    );

  if (!missingModules.length) {
    logger.success("All NPM dependencies are already installed.", { raw: true });
    return;
  }

  const confirmed = await askToInstallDependencies(
    `NPM dependencie(s) "${missingModules.join(", ")}" found to be used. Install them?`,
  );
  if (!confirmed) return;

  const installingSpinner = ora(`Installing dependencies...\n`);
  installingSpinner.start();

  try {
    // function definition down below
    await installPackages(missingModules);
  } catch (error) {
    installingSpinner.fail("Failed to install npm dependencies.");
    throw error;
  }

  installingSpinner.succeed(
    `Successfully installed npm dependencies: ${chalk.underline(missingModules.join(", "))}`,
  );
}

async function installPackages(dependencies: string[]) {
  let preferredPackageManager = getConfig()?.preferredPackageManager;

  if (!preferredPackageManager) {
    await askForPreferredPackageManager();
    preferredPackageManager = getConfig()?.preferredPackageManager;
  }

  if (!preferredPackageManager) {
    throw new Error("Unable to determine the preferred package manager.");
  }

  const installCommand = preferredPackageManager === "npm" ? "install" : "add";
  const { stdout } = await execa(preferredPackageManager, [installCommand, ...dependencies], {
    cwd: process.cwd(),
  });

  console.log(stdout);
}
