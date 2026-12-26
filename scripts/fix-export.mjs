// On Windows, `next build` writes preload files as "__next.insights/__PAGE__.txt",
// but the browser asks for "__next.insights.__PAGE__.txt". This adds the expected names.
import { copyFileSync, readdirSync } from "node:fs";
import { join, sep } from "node:path";

const OUT = "out";

for (const file of readdirSync(OUT, { recursive: true })) {
  const parts = file.split(sep);
  const start = parts.findIndex((part) => part.startsWith("__next."));
  if (start === -1 || start === parts.length - 1 || !file.endsWith(".txt")) continue;
  const name = parts.slice(start).join(".");
  copyFileSync(join(OUT, file), join(OUT, ...parts.slice(0, start), name));
}
