// @ts-ignore
import { expect, test } from "bun:test";
import collectDependencyPlan from "../lib/handleDependencies/collectDependencyPlan";

function sorted(names: string[]) {
  return [...names].sort();
}

test("plans installable dependencies of a component", () => {
  const plan = collectDependencyPlan("dropdown", "component");

  expect(plan.componentDependencies).toEqual(["button"]);
  expect(plan.hookDependencies).toEqual(["useClickOutside"]);
  expect(plan.utilDependencies).toEqual(["utils"]);
  expect(sorted(plan.npmDependencies)).toEqual(
    sorted(["class-variance-authority", "clsx", "framer-motion", "next", "react", "tailwind-merge"])
  );
});

test("includes the hook and packages a nested component needs", () => {
  const plan = collectDependencyPlan("tabs", "component");

  expect(plan.componentDependencies).toEqual(["button"]);
  expect(plan.hookDependencies).toEqual(["usePrevious"]);
  expect(plan.utilDependencies).toEqual(["utils"]);
  expect(sorted(plan.npmDependencies)).toEqual(
    sorted(["class-variance-authority", "clsx", "framer-motion", "next", "react", "tailwind-merge"])
  );
});

test("leaves loose component files out of the plan", () => {
  const drawer = collectDependencyPlan("drawer", "component");
  const modal = collectDependencyPlan("modal", "component");

  expect(drawer.componentDependencies).toEqual(["button"]);
  expect(drawer.utilDependencies).toEqual(["utils"]);
  expect(drawer.componentDependencies).not.toContain("client-only-portal");
  expect(modal.componentDependencies).toEqual([]);
  expect(modal.hookDependencies).toEqual([]);
  expect(modal.utilDependencies).toEqual(["utils"]);
  expect(sorted(modal.npmDependencies)).toEqual(
    sorted(["clsx", "framer-motion", "tailwind-merge"])
  );
});

test("does not list the requested item as its own dependency", () => {
  const plan = collectDependencyPlan("useClickOutside", "hook");

  expect(plan.componentDependencies).toEqual([]);
  expect(plan.hookDependencies).toEqual([]);
  expect(plan.utilDependencies).toEqual([]);
  expect(plan.npmDependencies).toEqual(["react"]);
});

test("plans the shipped utility and its package dependencies", () => {
  const plan = collectDependencyPlan("utils", "util");

  expect(plan.utilDependencies).toEqual([]);
  expect(sorted(plan.npmDependencies)).toEqual(["clsx", "tailwind-merge"]);
});
