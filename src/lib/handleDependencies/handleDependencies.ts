import collectDependencyPlan from "./collectDependencyPlan";
import installComponentDependencies from "./installComponentDependencies";
import installHookDependencies from "./installHookDependencies";
import installUtilDependencies from "./installUtilDependencies";
import installNpmDependencies from "./installNpmDependencies";
import type { RegistryItemType } from "../findRegistryItem";

export default async function handleDependencies(name: string, type: RegistryItemType) {
  const { componentDependencies, hookDependencies, utilDependencies, npmDependencies } = collectDependencyPlan(
    name,
    type
  );

  await installUtilDependencies(utilDependencies);
  await installHookDependencies(hookDependencies);
  await installComponentDependencies(componentDependencies);
  await installNpmDependencies(npmDependencies);
}
