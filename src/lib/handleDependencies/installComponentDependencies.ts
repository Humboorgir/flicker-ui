import chalk from "chalk";
import addComponent from "../addCommand/addComponent";
import askToInstallDependencies from "./askToInstallDependencies";
import { hasDependencyBeenInstalled } from "./dependencyInstallState";

export default async function installComponentDependencies(componentNames: string[]) {
  const pendingComponents = componentNames.filter(
    (name) => !hasDependencyBeenInstalled(name, "component")
  );
  if (!pendingComponents.length) return;

  const confirmed = await askToInstallDependencies(
    `Component(s) "${chalk.underline(pendingComponents.join(", "))}" found to be used. Add them to the project?`
  );
  if (!confirmed) return;

  for (const componentName of pendingComponents) await addComponent(componentName);
}
