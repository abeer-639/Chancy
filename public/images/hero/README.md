# public/images/hero

Expected files (add them manually). Nothing is requested from the server until a file exists here, and the
hero shows the brand gradient until then, so there are no 404s while the folder is empty.

| File | Size | Max weight | Notes |
|---|---|---|---|
| `hero-bg.webp` | 2400x1350 | 300 KB | Static background, picked up automatically |
| `hero-poster.webp` | 1920x1080 | 200 KB | Poster frame for the video |
| `hero-loop.mp4` | 1920x1080, 8-10s seamless loop, no audio | 4 MB | Subtle motion |

To turn on the video: add `hero-loop.mp4`, then set `videoEnabled: true` in `src/config/hero.ts`.
Restart `npm run dev` (or rebuild) after adding files so the list of existing images is refreshed.

Image/video prompts (English works best with most generators):
- hero-bg: "Deep teal abstract background, soft mint green and warm gold light trails converging like paths, glassmorphism depth, subtle grain, minimal, no text, no people"
- hero-loop: same scene, slow drifting light trails and gentle parallax, seamless loop, no text
