import { Command } from "commander";

import handleAddCommand from "../lib/addCommand/handleAddCommand";
import handleAddHook from "../lib/addCommand/handleAddHook";
import addUtil from "../lib/addCommand/handleAddUtil";

const addCommand = new Command("add")
  .description("Adds the specified component to your project")
  .argument("<string>", "name of the component")
  .option("--component", "install a component (default)")
  .option("--hook", "install a hook")
  .option("--util", "install a utility")
  .action(handleAdd);

type Options = { component: boolean; hook: boolean; util: boolean };

async function handleAdd(name: string, options: Options) {
  const { component: isComponent, hook: isHook, util: isUtil } = options;

  if (isComponent) return handleAddCommand(name);
  else if (isHook) return handleAddHook(name);
  else if (isUtil) return addUtil(name);
  else return handleAddCommand(name);
}

export default addCommand;
