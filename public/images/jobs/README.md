# public/images/jobs

Expected files (seed data references these names):

- `job-default.webp` (1200x630, max 120 KB) used when a job has no image
- `job-01.webp` ... `job-08.webp` (1200x630, max 120 KB each), one per seed job

Missing files are never requested: the card shows a gradient with the field icon instead.
Restart `npm run dev` (or rebuild) after adding files so the list of existing images is refreshed.

Prompt pattern: "Dark obsidian scene with a neon-lit abstract symbol of <field: code / design tools / charts / marketing megaphone / finance / sales handshake / people>, glass layers, minimal, no text"
