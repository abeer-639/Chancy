import fs from "node:fs";
import path from "node:path";

const MEDIA = /\.(webp|png|jpe?g|avif|gif|svg|mp4|webm)$/i;

/**
 * Lists every image and video file under public/images as a web path ("/images/jobs/job-01.webp").
 * Components only request an image that is in this list, so a file that has not been added yet
 * never produces a 404 in the console; they show their gradient fallback instead.
 * The list is read when the server renders the root layout (on each request in dev, at build time in production).
 */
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
    // No public/images folder yet: nothing is available.
  }
  return found;
}
