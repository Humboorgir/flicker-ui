export type CopyResult =
  | { status: "copied"; name: string }
  | { status: "skipped"; name: string }
  | { status: "failed" };
