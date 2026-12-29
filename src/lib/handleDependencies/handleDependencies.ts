import type { RegistryItemType } from "../findRegistryItem";

import installComponentDependencies from "./installComponentDependencies";
import installHookDependencies from "./installHookDependencies";
import installUtilDependencies from "./installUtilDependencies";
import installNpmDependencies from "./installNpmDependencies";
import parseDependencies from "./parseDependencies";

export default async function handleDependencies(name: string, type: RegistryItemType) {
  const { componentDependencies, hookDependencies, utilDependencies, npmDependencies } = parseDependencies(
    name,
    type,
  );

  await installUtilDependencies(utilDependencies);
  await installHookDependencies(hookDependencies);
  await installComponentDependencies(componentDependencies);
  await installNpmDependencies(npmDependencies);
}
