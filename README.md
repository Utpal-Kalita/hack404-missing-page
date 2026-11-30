# hack404-missing-page

Entry repo for the **404 Hackathon: "The missing page files"** by haX.baby.

- Event page: https://hax.baby/hack404
- Official problem statement: https://hax.baby/hack404/problem
- Status: work in progress. The idea (Séance) is described below as planned. Nothing is built or deployed yet.

## The challenge (from the official problem statement)

Build one deployed error page that is served whenever a visitor opens a route that does not exist on the site. Make it strange, personal and genuinely helpful.

1. **Return a true HTTP 404.** Missing top-level routes (`/ghost`) and nested ones (`/deep/lost/page`) must serve the custom page with document status 404. No redirect to `/404` with 200 OK, and no SPA catch-all that returns 200.
2. **Commit to one world.** Haunted, Cute or Old Computer, with an original lost place inside it.
3. **Hide something worth finding.** One memorable interaction. Sound starts silent with a visible mute. Provide a reduced-motion path.
4. **Offer a clear escape route.** Explain the miss in plain language and keep a visible Home, Back or suggested route that works in a fresh tab.

## Rules

- Teams of 1 to 3, any web stack.
- Submitted design and code must be created during the sprint. Planning and tooling setup may come earlier.
- Credit third-party and open-source libraries, fonts, audio and art.
- Disclose every AI tool used and what each helped with.
- Safe content: no malware, hidden trackers, crypto miners, pop-up traps, or hateful, gory or explicit material. Audio stays silent until clicked.
- Accessibility baseline: check at 360px width, keyboard-only navigation, readable contrast, `prefers-reduced-motion`.

## Deadline

Submissions open 30 Nov 2026, 05:17 IST and close **30 Nov 2026, 17:17 IST** sharp. One submission per team.

## Judging (100 points)

| Criterion | Points |
| --- | --- |
| Weirdness and originality | 30 |
| Helpfulness while lost | 20 |
| Craft and code quality | 20 |
| Delight and interaction | 15 |
| Accessibility and performance | 15 |

Mandatory pass/fail gates: missing routes render the custom 404, document status is 404, built inside the sprint, honest AI and asset disclosure.

## Prizes

1st Rs 50,000, 2nd Rs 25,000, 3rd Rs 10,000, plus winner certificates. All participants share a Rs 4,00,000 pool of .cv domains through ola.cv, and every valid submission gets a participation certificate.

## Submission checklist

- [ ] Public live site URL (home route and assets return 200)
- [ ] Verified HTTP 404 broken URL on the same host (shallow and nested)
- [ ] Public repo with a runnable README (this file)
- [ ] Short project story
- [ ] AI disclosure and asset credits
- [ ] Optional: 60-second walkthrough recording

## Project idea: Séance (planned, not built yet)

Séance is a 404 page that holds a séance for the missing URL: it asks the Internet Archive whether the page ever lived, and if so shows its last recorded transmission. If it never lived, it tunes the visitor to the closest real pages. A clear way home is always on screen.

World chosen: Haunted, using the optional theme "The Last Transmission".

**Theme fit.** Séance makes the theme literal: the archive's last snapshot of a URL is its actual last transmission, with a real date.

**Non-goals.** No backend, no login, no AI at runtime. A "Last Listener" guestbook is a stretch goal only.

### Goals, mapped to scoring

| Criterion | Points | How Séance plans to earn it |
| --- | --- | --- |
| Originality | 30 | Real archive data instead of a faked haunting; every dead link tells its own true story |
| Helpfulness while lost | 20 | Recovers lost content via the archived copy, plus fuzzy-matched suggestions for typos |
| Craft | 20 | One polished, fast, static page with three well-designed outcome states |
| Delight | 15 | The "Last seen alive" reveal, a slow fade-in, an optional static hiss |
| Accessibility | 15 | Keyboard-first, screen-reader friendly, reduced motion, sound off by default |

### How it works (planned)

1. A visitor hits a broken URL, for example `/blog/2021/summer-launch`.
2. The server returns the custom page with HTTP 404.
3. Instantly visible: the headline, the missing path in monospace, a "Return home" link and up to 3 suggested real pages.
4. A "Searching the archive..." line shows while the Wayback Machine lookup runs (3 second timeout), using `https://archive.org/wayback/available?url=<host><path>`.
5. The page resolves into one of three outcome states.

Suggestions come from fuzzy-matching the missing path against a `routes.json` list of real pages (title, path, keywords), ranked by edit distance on path segments plus keyword overlap. Everything is plain HTML, CSS and JavaScript on a static host, with no framework and no build step.

### Outcome states

| State | Trigger | Headline | What the visitor gets |
| --- | --- | --- | --- |
| Archived | Wayback returns a snapshot | "We made contact." | "Last seen alive: 14 March 2021", a link to the archived copy, plus suggestions |
| Never existed | Wayback returns no snapshot | "This station never broadcast." | Closest real pages ranked by fuzzy match, plus home |
| Out of range | Lookup fails or times out | "The archive is out of range tonight." | Suggestions and home, and a link to search the archive manually |

Tone: quiet and eerie, never jokey or scary. Visuals: near-black background, phosphor-green or warm amber type, faint scanlines, a slow fade-in for the archive result. Light mode swaps to aged paper and ink.

### Demo dead links (planned)

A brand-new site has no archive history, so the plan is to publish 3 or 4 short pages, archive each with the Wayback Machine's Save Page Now, then delete them. Those URLs become genuinely dead pages with genuine last transmissions and serve as demo links.

### Accessibility plan

- One `<h1>`, a `<main>` landmark, real links and buttons only.
- The archive result sits in an `aria-live="polite"` region.
- Keyboard: logical tab order with "Return home" first, visible focus rings, no keyboard traps.
- `prefers-reduced-motion`: no scanline flicker or fade.
- Body text contrast of at least 4.5:1 in dark and light themes.
- Sound off by default; the toggle is a labeled button with `aria-pressed`.
- Readable at 200% zoom and at 360px width with no sideways scroll.
- Page title "Lost signal (404) - <site name>" and `lang` set on `<html>`.
- Works with JavaScript disabled: home link and a static list of top pages still show.

### Scope

Must have: real 404, absolute asset paths, a plain `<a href="/">Return home</a>` (never `history.back()`), the missing path shown as escaped text, the archive lookup, fuzzy suggestions, three states. Should have: a form to hold a séance for any pasted link, a "First seen" date from the CDX API, a static hiss behind a sound toggle. Stretch: the Last Listener guestbook and a faded glimpse of the archived copy.

## How to run locally

> TODO: stack and run steps once the build starts.

## How 404 routing is set up

> TODO: describe how the host returns a real HTTP 404 with the custom page.

## Project story

> TODO: theme, idea, how it was built.

## AI disclosure

> TODO: list each AI tool used and what it helped with, or state "None". This README was drafted with an AI assistant from the official event page.

## Asset credits

> TODO: fonts, audio, art and libraries used.

## License

MIT (to be added with the first code commit).
