export default function stripFileExtension(filename: string): string {
  const lastDotIndex = filename.lastIndexOf(".");

  //  True when:
  //  no extension found (index === -1)
  //  hidden file (index === 0)
  if (lastDotIndex <= 0) return filename;

  return filename.slice(0, lastDotIndex);
}
