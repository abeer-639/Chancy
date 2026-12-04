# Chancy

Chancy is a prototype of a two-sided job platform that connects job seekers with companies. It was built as a portfolio project and runs entirely in the browser: there is no server and no database, and all data is demonstration data kept in `localStorage`.

A seeker browses jobs and applies using a small monthly allowance of points. Seekers can also complete short paid tasks, whose rewards accumulate in a wallet and can be converted into further points. A company publishes jobs with its own screening questions and reviews the applications it receives. Some positions are reserved for beginners and stay locked for experienced seekers.

The interface is in Arabic by default (right-to-left) with English available as an option (left-to-right). It starts in a light theme and offers a dark one.

## Stack

The application uses Next.js 16 with the App Router, TypeScript, and Tailwind CSS 4. Translation is handled by next-intl, animation by Framer Motion, and forms by react-hook-form with zod schemas. The interface components are Radix primitives written in the style of shadcn/ui. Tests are written with Playwright, and accessibility is checked with axe.

## Live Demo : https://chancyjob.vercel.app/

## Running the project

```bash
npm install
npm run dev
```

The development server listens on `http://localhost:3000`. On Windows, if `lightningcss` fails to load, delete `node_modules`, `package-lock.json` and `.next`, then run `npm install` again.

```bash
npm run build && npm start   # production build
npm run lint
npm run test:e2e             # end-to-end tests
```

## Demonstration accounts

All three accounts use the password `demo1234` and sign in through the ordinary login form.

| Account | Role | Notes |
|---|---|---|
| `seeker@chancy.demo` | Experienced seeker | Beginner positions are locked |
| `beginner@chancy.demo` | Beginner seeker | Beginner positions are open |
| `company@chancy.demo` | Company (Nova Labs) | Active subscription, existing jobs and applications |

The "reset demo data" button in the footer restores the initial state, including saved task progress.

## Pages

| Route | Content | Access |
|---|---|---|
| `/` | Landing page, the home page for everyone | all |
| `/login` | Sign in and sign up | visitors |
| `/jobs` | Job list with search, filters kept in the URL, and infinite scroll | signed in |
| `/jobs/[id]`, `/jobs/[id]/apply` | Job details and application form | signed in / seekers |
| `/applications` | Own applications (seeker) or received applications (company) | signed in |
| `/favorites` | Saved jobs or saved applications | signed in |
| `/startups` | Positions for beginners | signed in |
| `/tasks` | Short tasks with monetary rewards | seekers |
| `/wallet` | Balance, conversion to points, withdrawal requests | seekers |
| `/profile` | Profile | signed in |
| `/contact` | Contact form (demonstration only) | all |
| `/company/new-job`, `/company/my-jobs` | Publishing and managing jobs | companies |

## Design decisions

**State and persistence.** Application state lives in a React context driven by `useReducer` and is written to `localStorage` after each change. The modules in `src/services` imitate a network layer by adding a delay of 400 to 900 milliseconds and, when `?simulateError=1` is appended to a URL, by returning errors. As a result the components are written as they would be against a real API, which should make a later move to a backend less invasive.

**Route protection.** `src/proxy.ts` reads a cookie that stores the user's role and redirects accordingly. Because the cookie is written by the client, this protects the interface only and is not a security measure.

**Language and direction.** The chosen language is stored in a cookie named `locale`. It is read on the server in `src/i18n/request.ts`, so the `lang` and `dir` attributes of the page are correct on first render. Both message files, `messages/ar.json` and `messages/en.json`, contain the same keys. The sample jobs and accounts remain in Arabic in both languages, since they stand for user content and not for interface text.

**Theme.** The light theme is the default. A dark choice is stored under the key `chancy:theme:v2`; the version suffix exists so that an older stored preference is ignored. The three brand colors (`--stormy-teal`, `--mint-leaf`, `--royal-gold`) are defined in `globals.css`.

**Filters in the URL.** Search text, field and salary range are kept in the query string (`q`, `field`, `salaryMin`, `salaryMax`). Typing updates the URL with `replace` after a short pause, while choosing a field or resetting adds a history entry, so the back button behaves as one would expect. Unknown values are ignored.

**Points.** A seeker receives five points each month. Applying costs one point, editing an application is free, and deleting one does not return the point. Renewal compares a stored period key with the current month, so no scheduled job is needed. Renewal raises the balance to five at minimum and never removes points obtained by converting wallet money.

**Wallet.** Balances are stored in whole US dollars inside the user record. One dollar converts to ten points. Withdrawals require at least ten dollars and offer five methods (Sham Cash, Syriatel Cash, and three money-transfer services). A withdrawal request is only recorded with the status "processing"; no money moves. The reward for a task is added once, and the reducer enforces this.

**Subscription.** Publishing a job requires a subscription of 29 USD per month. Payment is simulated with a QR code, and the codes `STARTUP20` and `WELCOME10` give discounts of 20% and 10%.

**Motion.** Framer Motion is loaded through `LazyMotion` so that its features arrive in a separate chunk. Content fades in on scroll, the feature cards enter from alternating sides, and the lines at the top of the landing page drift like waves. All of this stops when the user's system requests reduced motion.

**Images.** The folders under `public/images` are intentionally empty. Each contains a README listing the expected file names, and a gradient is shown wherever an image is missing. To enable the hero video, place `hero-loop.mp4` in `public/images/hero` and set `videoEnabled` to `true` in `src/config/hero.ts`.

## Structure

```
src/app/          pages and layouts
src/components/   components, grouped by page or purpose
src/services/     simulated network layer
src/store/        state, reducer and persistence
src/lib/          constants, helpers and zod schemas
messages/         ar.json and en.json
e2e/              Playwright tests
```

## Testing

`npm run test:e2e` builds the project, serves it, and runs 63 tests. They cover sign-in and route protection, the seeker and company journeys, URL filters, tasks and the wallet, language switching, the sidebar on desktop and mobile, and the absence of horizontal scrolling on small screens. A separate file, `e2e/a11y.spec.ts`, runs axe against most pages and fails on serious or critical violations.

To use an installed Chrome instead of downloading Playwright's browser, set the path first:

```bash
PW_CHROMIUM_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" npm run test:e2e
```

On a slow machine, adding `--workers=1` avoids most timeouts.

## Known limitations

- Data is stored only in the browser, so it is lost when the browser is changed or its storage is cleared.
- A task reward is credited as soon as "submit task" is pressed, with no review step. This is acceptable for a demonstration and would not be for a real product.
- The CV builder is announced on the landing page as "coming soon" and has not been built.
- Files are not uploaded anywhere. For a CV only the file name is kept, and images are resized and stored in the browser.
- In development mode the Next.js indicator can cover part of the reset button; it does not appear in a production build.
