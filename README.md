# hack404-missing-page

Entry repo for the **404 Hackathon: "The missing page files"** by haX.baby.

- Event page: https://hax.baby/hack404
- Official problem statement: https://hax.baby/hack404/problem
- Status: work in progress. The project idea is not written here yet.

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

## Séance

A 404 page that holds a séance for the missing URL. It asks the Internet Archive whether the page ever lived and, if it did, shows the day it was last seen alive with a link to its ghost. If it never lived, it tunes you to the closest real pages. "Return home" is always the first thing on screen.

World: **Haunted**. Theme: **The Last Transmission**.

Live site: _TBD_

### Try these dead links

The ghost pages still need planting: publish them, archive each with https://web.archive.org/save, then delete them.

- `/ghosts/summer-launch` (archived; to be planted)
- `/ghosts/first-transmission` (archived; to be planted)
- `/ghosts/radio-silence` (archived; to be planted)
- `/this/never/existed` (never existed)

### How it works

1. The host serves `404.html` with HTTP 404 for every unknown path. Asset paths are absolute (`/seance.css`), so the page works at any depth.
2. The missing path is shown as text, never HTML. The three nearest pages from `routes.json` are ranked by edit distance and keyword overlap on the path's words.
3. `seance.js` calls `https://archive.org/wayback/available` with a 3-second `AbortController` timeout. It then settles into one of three states:
   - **We made contact:** "Last seen alive" with the date, plus a "First seen" date from the CDX API.
   - **This station never broadcast:** no snapshot exists.
   - **The archive is out of range tonight:** the lookup errored or timed out. A manual archive search link is shown.
4. A form lets you hold a séance for any other dead link.
5. A static hiss plays on the reveal. Sound is off by default.

The whole site is about 75 KB including fonts, with no framework and no build step.

### How to run locally

Serve the folder with any static server that returns `404.html` for unknown paths. Netlify, GitHub Pages and Vercel all do this by default. Check with `curl -I <site>/does-not-exist` and look for `404`.

### Accessibility

- One `<h1>`, a `<main>` landmark, and real links and buttons.
- "Return home" is the first stop when you press Tab, and every focus ring is visible.
- The archive result sits in an `aria-live="polite"` region, so screen readers announce it when it arrives.
- Under `prefers-reduced-motion` there is no fade and no blinking cursor.
- Amber or ink on near-black or paper, at 4.5:1 contrast or better. The page follows the system light/dark setting.
- Sound is off by default. The toggle is a labelled button with `aria-pressed`.
- No sideways scroll at 360px.
- With JavaScript disabled, the home link and the static page list still work.

## Project story

Theme: The Last Transmission. Every dead URL was once a living page, and the Internet Archive often caught its final broadcast. Séance holds a séance for the link you followed. If the page ever lived, you see the day it was last seen alive and can visit its ghost. If not, you are tuned to the nearest real pages.

## AI disclosure

- I used Claude (Anthropic) to brainstorm the concept and draft the PRD.
- Claude Code wrote the first version of the HTML, CSS, JavaScript and this README from that PRD, using the open-source "taste-skill" design skill (Leonxlnx/taste-skill). It also ran the skill's copy checks.
- _[Describe your own review, edits and testing here.]_

## Asset credits

- Fonts: Host Grotesk and JetBrains Mono (SIL Open Font License), self-hosted in `/fonts`. The palette and type pairing were dealt by taste-skill.
- Audio: generated in the browser with the Web Audio API.
- Data: the Internet Archive's Wayback Machine APIs.

## License

MIT (to be added with the first code commit).
