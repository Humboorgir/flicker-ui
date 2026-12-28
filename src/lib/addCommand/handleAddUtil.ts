import chalk from "chalk";
import logger from "../logger";
import addUtil from "./addUtil";
import handleDependencies from "../handleDependencies";

export default async function handleAddUtil(utilName: string) {
  const result = await addUtil(utilName);
  if (result.status === "failed") return;

  await handleDependencies(result.name, "util");
}
