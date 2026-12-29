// @ts-ignore
import { expect, test } from "bun:test";
import parseDependencies from "../lib/handleDependencies/parseDependencies";

function sorted(names: string[]) {
  return [...names].sort();
}

test("returns direct installable dependencies of a component", () => {
  const plan = parseDependencies("dropdown", "component");

  expect(plan.componentDependencies).toEqual(["button"]);
  expect(plan.hookDependencies).toEqual(["useClickOutside"]);
  expect(plan.utilDependencies).toEqual(["utils"]);
  expect(sorted(plan.npmDependencies)).toEqual(sorted(["class-variance-authority", "framer-motion", "react"]));
});

test("leaves nested dependencies for that component's install workflow", () => {
  const plan = parseDependencies("tabs", "component");

  expect(plan.componentDependencies).toEqual(["button"]);
  expect(plan.hookDependencies).toEqual(["usePrevious"]);
  expect(plan.utilDependencies).toEqual(["utils"]);
  expect(sorted(plan.npmDependencies)).toEqual(sorted(["framer-motion", "react"]));
});

test("includes file-based components and ignores unsupported loose files", () => {
  const drawer = parseDependencies("drawer", "component");
  const modal = parseDependencies("modal", "component");

  expect(sorted(drawer.componentDependencies)).toEqual(sorted(["button", "client-only-portal"]));
  expect(drawer.utilDependencies).toEqual(["utils"]);
  expect(modal.componentDependencies).toEqual(["focus-lock"]);
  expect(modal.hookDependencies).toEqual([]);
  expect(modal.utilDependencies).toEqual(["utils"]);
  expect(modal.npmDependencies).toEqual(["framer-motion"]);
});

test("does not list the requested item as its own dependency", () => {
  const plan = parseDependencies("useClickOutside", "hook");

  expect(plan.componentDependencies).toEqual([]);
  expect(plan.hookDependencies).toEqual([]);
  expect(plan.utilDependencies).toEqual([]);
  expect(plan.npmDependencies).toEqual(["react"]);
});

test("returns the shipped utility's package dependencies", () => {
  const plan = parseDependencies("utils", "util");

  expect(plan.utilDependencies).toEqual([]);
  expect(sorted(plan.npmDependencies)).toEqual(["clsx", "tailwind-merge"]);
});
