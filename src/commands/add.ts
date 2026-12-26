import { Command } from "commander";

import addComponent from "../lib/addCommand/addComponent";
import addHook from "../lib/addCommand/addHook";
import addUtil from "../lib/addCommand/addUtil";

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

  if (isComponent) return addComponent(name);
  else if (isHook) return addHook(name);
  else if (isUtil) return addUtil(name);
  else return addComponent(name);
}

export default addCommand;
