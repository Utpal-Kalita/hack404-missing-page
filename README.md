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

## Project idea

> TODO: to be filled in with the idea supplied by the entrant. Nothing is assumed here.

World chosen: _TBD_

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
