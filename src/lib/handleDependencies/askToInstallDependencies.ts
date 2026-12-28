import prompts from "prompts";
import { loggerMessage } from "../logger";

export default async function askToInstallDependencies(message: string) {
  const { confirm } = await prompts({
    type: "confirm",
    name: "confirm",
    message: loggerMessage.alert(message),
  });

  if (typeof confirm !== "boolean") {
    throw new Error("Dependency installation prompt was cancelled.");
  }

  return confirm;
}
