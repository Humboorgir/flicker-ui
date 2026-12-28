import chalk from "chalk";
import logger from "../logger";
import addHook from "./addHook";
import handleDependencies from "../handleDependencies";

export default async function handleAddHook(hookName: string) {
  const result = await addHook(hookName);
  if (result.status === "failed") return;

  await handleDependencies(result.name, "hook");
}
