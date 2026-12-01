/**
 * Hero media. Files live in public/images/hero (see the README there).
 * - hero-bg.webp replaces the gradient automatically as soon as the file exists.
 * - To turn on the looping video, add hero-loop.mp4 (and ideally hero-poster.webp) and set `videoEnabled` to true.
 */
export const HERO = {
  videoEnabled: false,
  image: "/images/hero/hero-bg.webp",
  poster: "/images/hero/hero-poster.webp",
  video: "/images/hero/hero-loop.mp4",
} as const;
