import chalk from "chalk";
import addHook from "../addCommand/addHook";
import askToInstallDependencies from "./askToInstallDependencies";
import { hasDependencyBeenInstalled } from "./dependencyInstallState";

export default async function installHookDependencies(hookNames: string[]) {
  const pendingHooks = hookNames.filter((name) => !hasDependencyBeenInstalled(name, "hook"));
  if (!pendingHooks.length) return;

  const confirmed = await askToInstallDependencies(
    `Hook(s) "${chalk.underline(pendingHooks.join(", "))}" found to be used. Add them to the project?`
  );
  if (!confirmed) return;

  for (const hookName of pendingHooks) await addHook(hookName);
}
