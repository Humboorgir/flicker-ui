import findRegistryItem from "../findRegistryItem";
import type { RegistryItemType } from "../findRegistryItem";
import parseDependencies from "./parseDependencies";

export type DependencyPlan = {
  componentDependencies: string[];
  hookDependencies: string[];
  utilDependencies: string[];
  npmDependencies: string[];
};

type PlanBuilder = {
  componentDependencies: Set<string>;
  hookDependencies: Set<string>;
  utilDependencies: Set<string>;
  npmDependencies: Set<string>;
  visited: Set<string>;
};

export default function collectDependencyPlan(name: string, type: RegistryItemType): DependencyPlan {
  const plan: PlanBuilder = {
    componentDependencies: new Set(),
    hookDependencies: new Set(),
    utilDependencies: new Set(),
    npmDependencies: new Set(),
    visited: new Set(),
  };

  visitRegistryItem(plan, name, type, true);

  return {
    componentDependencies: [...plan.componentDependencies],
    hookDependencies: [...plan.hookDependencies],
    utilDependencies: [...plan.utilDependencies],
    npmDependencies: [...plan.npmDependencies],
  };
}

function visitRegistryItem(plan: PlanBuilder, name: string, type: RegistryItemType, isRoot: boolean) {
  const item = findRegistryItem(type, name);
  // An import counts only when it points at an installable registry item.
  // Loose files such as focus-lock are still copied into projects by hand.
  if (!item) return;

  const visitKey = `${type}:${item.name.toLowerCase()}`;
  if (plan.visited.has(visitKey)) return;
  plan.visited.add(visitKey);

  const dependencies = parseDependencies(item.name, type);

  for (const packageName of dependencies.npmDependencies) plan.npmDependencies.add(packageName);
  for (const utilName of dependencies.utilDependencies) visitRegistryItem(plan, utilName, "util", false);
  for (const hookName of dependencies.hookDependencies) visitRegistryItem(plan, hookName, "hook", false);
  for (const componentName of dependencies.componentDependencies)
    visitRegistryItem(plan, componentName, "component", false);

  if (isRoot) return;

  if (type === "component") plan.componentDependencies.add(item.name);
  if (type === "hook") plan.hookDependencies.add(item.name);
  if (type === "util") plan.utilDependencies.add(item.name);
}
