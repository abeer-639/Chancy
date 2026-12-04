import fs from "node:fs";
import path from "node:path";

const MEDIA = /\.(webp|png|jpe?g|avif|gif|svg|mp4|webm)$/i;

export function listAvailableImages(): string[] {
  const publicDir = path.join(process.cwd(), "public");
  const found: string[] = [];

  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (MEDIA.test(entry.name)) found.push(`/${path.relative(publicDir, full).split(path.sep).join("/")}`);
    }
  };

  try {
    walk(path.join(publicDir, "images"));
  } catch {
  }
  return found;
}
