# hack404-missing-page

Entry repo for the **404 Hackathon: "The missing page files"** by haX.baby.

- Event page: https://hax.baby/hack404
- Official problem statement: https://hax.baby/hack404/problem
- Status: built, deployed and tested. Live at https://seance-404.roadsense-demo.workers.dev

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

- [x] Public live site URL (home route and assets return 200)
- [x] Verified HTTP 404 broken URL on the same host (shallow and nested)
- [x] Public repo with a runnable README (this file)
- [x] Short project story
- [x] AI disclosure and asset credits
- [ ] Optional: 60-second walkthrough recording

## Séance

A 404 page that asks the Internet Archive when the missing page was last seen. If the page ever lived, a departure board posts its real capture dates and a sign leads to its archived copy. If it never existed, signs point to the closest real pages. "Return home" is always the first sign.

Theme: **The Last Transmission**. A dead link is a missed departure, and the page is styled as airport wayfinding: sign yellow, sign black, white pictograms, arrows locked to the edge.

Live site: https://seance-404.roadsense-demo.workers.dev

### Try these dead links

Four ghost pages were published, saved to the Wayback Machine, then deleted, so they now return 404 and the archive remembers them. Each shows the archived state with its real capture date (30 November 2026):

- `/blog/2021/summer-launch`
- `/notes/last-light`
- `/projects/lighthouse-log`
- `/archive/midnight-platform`
- `/this/never/existed` shows the never-existed state.

### How it works

1. The host serves `404.html` with HTTP 404 for every unknown path. Asset paths are absolute (`/seance.css`), so the page works at any depth.
2. The missing path is shown as text, never HTML. The real pages in `routes.json` are ranked by edit distance and keyword overlap and shown as "From here to" signs.
3. `seance.js` calls the Wayback availability API and the CDX API (for the first capture) side by side, with a 3-second timeout. The page then settles into one of three states:

   | State | Headline | What the visitor gets |
   | --- | --- | --- |
   | Archived | "We made contact." | A board with the first capture, last capture and today, plus an "Open the archived copy" sign showing its real age |
   | Never existed | "This page never existed." | The signs to real pages, moved above the board |
   | Out of range | "The archive is out of range." | The signs to real pages, a manual archive search link and a retry |

4. A minimal walking-figure game: tap or press Space to walk toward a gate sign showing the dead page's address, jumping suitcases. Distance is counted in the real days since the last capture. It never starts on its own.
5. Sound is off by default. When turned on, a two-note chime plays when the board settles, with small blips in the game.
6. A form lets you look up any other dead link.

Plain HTML, CSS and JavaScript, with no framework and no build step. The site is about 84 KB including self-hosted fonts.

### How to run locally

Serve the folder with any static server that returns `404.html` for unknown paths. Netlify, GitHub Pages and Vercel all do this. Check with `curl -I <site>/does-not-exist` and look for `404`.

### Accessibility

- One `<h1>`, a `<main>` landmark, and real links and buttons.
- "Return home" is the first sign and the first stop after the site links; focus rings are visible.
- The result is announced through an `aria-live` region. Board characters have a plain-text copy for screen readers.
- Under `prefers-reduced-motion`, the board's flip animation and the sign motion stop.
- Black on sign yellow is about 13:1; secondary text is 8.7:1.
- Every target is at least 44px. Nothing scrolls sideways at 320px or at 200% text.
- With JavaScript disabled, Return home and the static signs to real pages still work.

## Project story

Theme: The Last Transmission. Every dead URL was once a living page, and the Internet Archive often caught its final departure. Séance treats a broken link like a missed flight. It posts the real dates the archive saw the page, gives you a sign to its archived copy, and signs the way to pages that still exist. Built in an afternoon with plain HTML, CSS and JavaScript, the Wayback Machine APIs, and a static host that serves a real 404.

## AI disclosure

- Claude Code wrote the HTML, CSS, JavaScript and this README from that PRD. It used two open-source design skills:
  - taste-skill (Leonxlnx/taste-skill)
  - Impeccable, for design critique, audit, redesign and review
- The idea and direction are mine: the Séance PRD (Wayback lookup, three states, dead-link suggestions) is my own brief.
- My AI assistant (Instinct) created this repository, deployed the site to Cloudflare Workers, planted the four ghost pages and saved them to the Wayback Machine, and tested the result (404 status on shallow and nested paths, ghost pages, 360px width, keyboard, reduced motion, Lighthouse).
- Two small code changes came from that testing, both made by the assistant: the archive timeout (3 to 6 seconds) and keeping slashes raw in the Wayback lookup.

## Asset credits

- Fonts:
  - Hind, by the Indian Type Foundry
  - Red Hat Mono, by Red Hat

  Both are under the SIL Open Font License and self-hosted in `/fonts`.
- Icons and pictograms: drawn for this project as SVG and canvas.
- Audio: generated in the browser with the Web Audio API.
- Data: the Internet Archive's Wayback Machine APIs.

## License

MIT. See the LICENSE file.
