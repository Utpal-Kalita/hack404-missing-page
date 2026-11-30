# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: lost visitors.** Someone who followed a broken link or typed a wrong URL. They want either the content they were after or the fastest way to something real.
- **Secondary: hackathon judges.** Judges of the 404 Hackathon ("The missing page files", haX.baby, 30 Nov 2026) score the page for:

  | Criterion | Points |
  | --- | --- |
  | Originality | 30 |
  | Helpfulness while lost | 20 |
  | Craft | 20 |
  | Delight | 15 |
  | Accessibility | 15 |

  They open dead links from a fresh tab, check that the server returns a real 404, and test keyboard use, 360px width and reduced motion.

## Product Purpose

Séance is a 404 page that holds a séance for the missing URL. It asks the Internet Archive whether the page ever lived. If it did, Séance shows the date of the archive's last copy as "last seen alive" and links to that copy. If it never existed, Séance points the visitor to the closest real pages. Success means every lost visitor leaves with recovered content or a working route onward.

## Positioning

Every haunting on this page is real data. The last snapshot of the URL in the Wayback Machine is its actual "last transmission", with a true date, so every dead link tells its own story. A themed 404 page with made-up spookiness cannot claim this. The hackathon theme is "The Last Transmission". The page itself is styled as airport wayfinding: a dead link is a missed departure, and the page is the sign that gets you somewhere real.

## Operating Context

- **How a visit plays out:** the visitor hits an unknown path and the host returns `404.html` with HTTP 404.
- **What shows at once:** the missing path, "Return home" and up to 3 suggested pages ranked by fuzzy match.
- **Archive lookup:** the Wayback availability API, with a 3 s timeout, settles into one of three states:
  - **Archived:** "We made contact."
  - **Never existed:** "This page never existed."
  - **Out of range:** "The archive is out of range."
- **Lookup form:** visitors can also look up any other dead link.
- **Demo ghost pages:** a few pages get published, saved with Save Page Now, then deleted. They don't exist yet.

## Capabilities and Constraints

- **Stack:** static HTML, CSS and JS, with no backend, login or runtime AI. The real pages are listed in `routes.json`. Asset paths are absolute so the page works at any depth.
- **Archive APIs:** availability (`archive.org/wayback/available`) and CDX (first-seen date). Whether the browser is allowed to call them from the deployed site is still untested.
- **Out of scope for now:** the "Last Listener" guestbook is a stretch goal and isn't built. The host isn't chosen yet.
- **Targets from the PRD, not locked as permanent rules:** under 100 KB, no build step, a quiet and eerie tone, sound off by default.

## Brand Commitments

- **Name:** Séance.
- **Binding rule: real archive data only.** Never fake a haunting. Every date or "last seen" claim comes from the Wayback Machine, and when the archive can't answer, the page says so.
- **Binding rule: the way home is always visible.** A plain `<a href="/">Return home</a>` sits above the fold and is the first Tab stop, and suggestions render at once without waiting on the network. It never uses `history.back()`.

## Evidence on Hand

- **What exists:** no real archived demo URLs yet, since the ghost pages aren't planted. The PRD is in the conversation history, and the README covers the story and the AI disclosure.
- **Must not be invented:** archive dates, visitor counts, testimonials and any "Last Listener" numbers.

## Product Principles

1. **Truth over theatre.** The eeriness comes from real dates, never from invented ones.
2. **Help before atmosphere.** The way home and the suggestions come first. The séance comes after them.
3. **Every outcome is complete.** Each of the three states, including archive failure, leaves the visitor with a useful page.
4. **Works for everyone.** It works from a fresh tab, with the keyboard, with a screen reader, with JavaScript off and with reduced motion.

## Accessibility & Inclusion

- One `<h1>` and a `<main>` landmark.
- The archive result is announced through `aria-live="polite"`.
- Focus rings are visible, and "Return home" is the first Tab stop.
- `prefers-reduced-motion` is respected.
- Text contrast is at least 4.5:1 in both themes.
- The sound toggle uses `aria-pressed`.
- The page stays readable at 200% zoom and at 360px wide.
