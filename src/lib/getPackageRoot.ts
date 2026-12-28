import { existsSync } from "node:fs";
import path from "node:path";
import getDirname from "./getDirname";

// The CLI runs from dist/ after it is built, and from src/ in tests.
// Walk upwards until we find the folder that actually ships components and hooks.
export default function getPackageRoot() {
  let directory = getDirname();

  while (true) {
    if (isPackageRoot(directory)) return directory;

    const parent = path.dirname(directory);
    if (parent === directory) break;

    directory = parent;
  }

  throw new Error(
    "Couldn't find the flicker-ui installation. Expected a package folder containing components and hooks."
  );
}

function isPackageRoot(directory: string) {
  return (
    existsSync(path.join(directory, "package.json")) &&
    existsSync(path.join(directory, "components")) &&
    existsSync(path.join(directory, "hooks"))
  );
}
