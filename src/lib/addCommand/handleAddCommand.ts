import chalk from "chalk";
import logger from "../logger";
import addComponent from "./addComponent";
import handleDependencies from "../handleDependencies";

export default async function handleAddCommand(componentName: string) {
  // First, add the component, then, (if it succeeded) install its dependencies.
  const result = addComponent(componentName);
  if (result.status === "failed") return;

  await handleDependencies(result.name, "component");
}
