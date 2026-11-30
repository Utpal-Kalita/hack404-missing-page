---
name: Séance
description: A 404 page signed like an airport concourse, with the archive's real capture dates posted on a departure board.
colors:
  sign-yellow: "#ffcc00"
  sign-black: "#0b0b0b"
  panel-frame: "#1a1a1a"
  ink-on-yellow: "#3a3000"
  pictogram-white: "#ffffff"
  board-rule: "#333333"
  board-row-rule: "#262626"
  board-dim: "#bdbdbd"
  foot-text: "#d6d6d6"
typography:
  display:
    fontFamily: "Hind, Frutiger, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 9vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Hind, Frutiger, Segoe UI, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "Hind, Frutiger, Segoe UI, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.15
  lede:
    fontFamily: "Hind, Frutiger, Segoe UI, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Hind, Frutiger, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Hind, Frutiger, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1
  data:
    fontFamily: "Red Hat Mono, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0.06em"
rounded:
  none: "0px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  gutter-wide: "32px"
  section: "40px"
components:
  sign:
    backgroundColor: "{colors.sign-yellow}"
    textColor: "{colors.sign-black}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "10px 16px 10px 10px"
    height: "64px"
  sign-hover:
    backgroundColor: "{colors.sign-black}"
    textColor: "{colors.sign-yellow}"
  sign-lead:
    backgroundColor: "{colors.sign-black}"
    textColor: "{colors.sign-yellow}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "10px 16px 10px 10px"
    height: "64px"
  sign-lead-hover:
    backgroundColor: "{colors.sign-yellow}"
    textColor: "{colors.sign-black}"
  sign-row:
    backgroundColor: "{colors.sign-yellow}"
    textColor: "{colors.sign-black}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "10px 16px 10px 0"
    height: "60px"
  pictogram:
    backgroundColor: "{colors.sign-black}"
    textColor: "{colors.pictogram-white}"
    rounded: "{rounded.none}"
    size: "44px"
  pictogram-on-black:
    backgroundColor: "{colors.sign-yellow}"
    textColor: "{colors.sign-black}"
    rounded: "{rounded.none}"
    size: "44px"
  departure-board:
    backgroundColor: "{colors.sign-black}"
    textColor: "{colors.sign-yellow}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  departure-row-hot:
    backgroundColor: "{colors.sign-yellow}"
    textColor: "{colors.sign-black}"
  input-lookup:
    backgroundColor: "{colors.pictogram-white}"
    textColor: "{colors.sign-black}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "48px"
  button-primary:
    backgroundColor: "{colors.sign-black}"
    textColor: "{colors.sign-yellow}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.panel-frame}"
    textColor: "{colors.sign-yellow}"
  top-band:
    backgroundColor: "{colors.sign-black}"
    textColor: "{colors.sign-yellow}"
    typography: "{typography.label}"
    height: "56px"
  foot-band:
    backgroundColor: "{colors.sign-black}"
    textColor: "{colors.foot-text}"
---

# Design System: Séance

## Overview

**Creative North Star: "The Concourse After Departure"**

Séance treats a dead address as a gate whose flight has already left. The page is a stretch of airport wayfinding: a yellow sign panel as the ground, sign-black type set big and plain, white pictograms in black squares, and a departure board that posts the Internet Archive's real capture times. The visitor is never lost for long; every route onward is a sign, and the sign is the whole target.

The system is flat, square and high-contrast by construction. Depth comes from inversion (yellow to black), never from shadow or blur. Density is calm: one column at a 68rem measure, signs stacked in a tight grid, generous 40px breaks between sections. Motion is mechanical and brief, the split-flap settle of the board and a 120ms inversion on signs, and it all stops under reduced motion. Sound exists but stays off until the visitor asks for it.

**Key Characteristics:**
- Sign yellow is the page, not an accent; black and white do the work on top of it.
- Every icon is a white stroke pictogram in a square black container, never a loose glyph.
- Direction arrows sit in the pictogram square on the sign's leading edge.
- State changes are inversions: yellow panel to black panel, black square to yellow square.
- Data (times, paths, URLs typed by the visitor) is mono; everything a person reads as language is Hind.
- Square corners everywhere; hairline rules instead of boxes wherever a list of routes runs: 2px sign-black over a list, 1px between its rows.

## Colors

A three-colour signage palette, yellow, black and white, with a short ladder of greys that live only inside black bands.

### Primary
- **Sign Yellow** (sign-yellow): the page ground and every sign panel at rest; also the type colour on black bands (top band links, board rows, lead sign) and the "hot" row fill on the departure board.

### Neutral
- **Sign Black** (sign-black): body text, 2px sign borders, pictogram squares, the top and foot bands, the departure board, primary buttons, focus outlines and text selection.
- **Panel Frame** (panel-frame): the hover state of the primary button, a one-step lift on a control that has no yellow state to flip to.
- **Ink on Yellow** (ink-on-yellow): secondary text on yellow (lede, sign sublines including the lead sign's subline on hover, "You followed", walker caption). An olive-black at 8.7:1 on sign yellow.
- **Pictogram White** (pictogram-white): the stroke colour inside pictograms, the board heading, and the lookup field ground.
- **Board Rule** (board-rule) and **Board Row Rule** (board-row-rule): 1px hairlines under the board heading and between board rows.
- **Board Dim** (board-dim): past or empty rows on the board ("You / Too late", "No signal") and the "UTC" tag in the board heading.
- **Foot Text** (foot-text): footer copy on the black foot band; links in that band switch back to sign yellow.

### Named Rules
**The Three-Colour Sign Rule.** Surfaces are yellow, black or white. Greys exist only as hairlines and dimmed text inside a black band; they never become a surface on the yellow ground.

**The Inversion Rule.** Interaction and emphasis swap yellow and black. A yellow sign on hover becomes black with yellow type and a yellow pictogram square; the black lead sign does the reverse and becomes yellow with black type and a black pictogram square; the board's live row becomes yellow with black type. No new colour is ever introduced for state.

## Typography

**Display Font:** Hind (with Frutiger, Segoe UI, system-ui)
**Body Font:** Hind
**Label/Mono Font:** Red Hat Mono (with ui-monospace, Menlo, Consolas)

**Character:** Hind is a humanist sans in the Frutiger tradition that real wayfinding is set in, open and legible at distance; Red Hat Mono is the board's flap typeface and the voice of machine data. Both are self-hosted (Hind 400/600/700, Red Hat Mono variable 300–700).

### Hierarchy
- **Display** (700, clamp(2.75rem, 9vw, 6rem), 0.95, -0.025em, max 14ch, balanced wrap): set at sign scale, the one state headline per page ("This page has gone.", "We made contact.").
- **Headline** (700, 1.5rem, 1.2): section titles ("From here to", "While you're here", "Look up another dead link").
- **Title** (700, 1.25rem, 1.15): the destination line on a sign.
- **Lede** (400, 1.1875rem, 1.55, ink-on-yellow): the one explanatory paragraph under the display line.
- **Body** (400, 1.0625rem, 1.55, max 62ch): prose.
- **Label** (600, 0.9375rem): top-band links and the sound toggle; form labels use 600 at body size; sign sublines use 400 at 0.9375rem.
- **Data** (Red Hat Mono 500, 1rem, 1.35, 0.06em, uppercase on the board): departure board rows. The same face at 500/1rem/1.4 without uppercase sets the followed path and the lookup input.

### Named Rules
**The Data Is Mono Rule.** Red Hat Mono is reserved for machine strings: UTC times, board events, paths and URLs. Headlines, signs and prose are never mono.

## Layout

A single centred column, max 68rem (the --measure token), with a 16px side gutter that becomes 32px from 40rem up. Main content opens with clamp(1.5rem, 6vh, 3.5rem) of top padding and 3rem at the bottom. Major blocks (sign group, departure board, walker strip, suggestions) are separated by 40px; signs inside a group stack with an 8px gap. From 40rem, sign groups become two equal columns, and a lone sign spans both. Below 30rem, each board row reflows into a two-column grid (event left, status right) with the time on its own line above at 0.875rem; the hot row's yellow fills the whole grid row.

The page order is a wayfinding order: state headline, the path followed, the lead sign home, the board, then "From here to" signs, then the optional walker and lookup form. When the archive has no answer to post (never captured, or out of range), "From here to" moves above the board, so the real routes come before the short result; an archived page keeps its board first. Full-bleed black bands cap the top (wordmark and links, min 56px) and the foot.

## Elevation & Depth

Flat. There are no shadows, gradients or blurs anywhere in the build. Depth is carried by the black bands sitting on the yellow ground and by inversion on interaction. The board is a black slab on yellow; its "hot" row is a yellow strip punched through it.

### Named Rules
**The Lit Panel Rule.** Elevation is a colour swap, not a shadow. If something needs to stand forward, it turns black on yellow (or yellow on black).

## Shapes

Square everywhere (0 radius): signs, pictogram squares, board, field, buttons. Outlines are 2px sign-black on standalone yellow-ground components; lists of routes drop the boxes for a 2px top rule and 1px sign-black hairlines between rows; inside the board, separators are 1px grey hairlines. Pictograms are drawn on a 24-unit grid with a 2.6 stroke, square caps and mitred joins, filling 62% of their square. The wordmark and favicon pictogram is the exit mark: a doorway frame with an arrow at its threshold, black on a yellow square. The walker game draws in the heavier, filled register of real airport figure pictograms (solid head, thick torso and limbs, flat ends) because it is a figure, not a direction mark.

## Components

### Sign (signature)
The system's one link component: a full-width band where the whole surface is the target.
- **Shape:** square, 2px sign-black border, min height 64px, 10px/16px/10px/10px padding, 16px gap between pictogram and text.
- **Plain:** sign yellow panel, sign-black title (Title role) with an ink-on-yellow subline (path or short description), black pictogram square with white arrow on the leading edge.
- **Lead:** the one primary route on a page (Return home, Follow a dead link). Black panel, yellow title and subline, yellow pictogram square with black arrow. At most one lead per sign group.
- **Hover / Focus:** plain signs invert to black panel, yellow type, yellow pictogram square, over 120ms ease. The lead sign inverts the other way: yellow panel, black title, ink-on-yellow subline, black pictogram square with a white arrow. Focus uses the same inversion plus the global 3px black outline at 3px offset.
- **Row (in a list):** inside "From here to" a sign drops its box: no border of its own, flush left (no leading padding), min height 60px, a 1px sign-black hairline under each row, and the list capped by a 2px sign-black top rule. On hover and focus the row inverts like any sign and its content steps 10px in from the left over 150ms.
- **Arrows:** a left arrow means "go back/home", a right arrow means "go to this page", a diagonal out-arrow means "leaves this site" (the archived copy).

### Pictogram Square
A 44px black square holding a white stroke icon (32px and inverted to a black exit mark on yellow in the wordmark). The only icon container in the system; the lookup field's search icon is the one icon drawn bare, in black stroke, inside its white field.

### Departure Board (signature)
The archive result, posted as departures in yellow on black.
- **Heading:** white Hind 700 1rem, with a dim "UTC" tag right-aligned, over a 1px board-rule line.
- **Rows:** Red Hat Mono 500 uppercase, 0.06em tracking, tabular figures in the time column; columns are time, event, status (right-aligned). The last capture is the "hot" row (yellow fill, black type); past or empty rows are board dim.
- **States:** "Checking the archive…" while waiting; Arrived / Departed / Too late when archived; one dim row for never-captured or no-signal; a note line with "Search the archive yourself" and a "try again" link-button when the archive is out of range.
- **Motion:** on reveal every character settles like a split flap, 0.5s in 4 steps, scaling from 10% height, staggered 18ms per character. Flaps are grouped per word in no-wrap spans so a word never breaks between characters. A screen-reader copy of each cell is kept separate from the animated flaps.
- **Narrow screens:** below 30rem the row becomes a grid, time above at 0.875rem, event and status side by side beneath.

### Walker Strip
An optional game strip after the signs: an unframed full-width button holding a 132px canvas drawn straight on the yellow ground over a solid 2px black floor line. A filled black walker pictogram, always mid-stride, jumps black suitcases (each with a yellow tag stripe) toward a gate sign: a black post and black panel with the dead path in yellow Red Hat Mono 600 12px. Distance is counted in real days since the archive's last capture ("Day N of M", Hind 600 15px, right-aligned); reaching the gate ends with "You reached the gate. The page had already left." and the chime. With no capture the walk has no gate and simply counts days. User-started only; it pauses, never resets, when the tab hides or the strip scrolls out of view.

### Inputs / Fields
- **Style:** white field, 2px sign-black border, square, min height 48px, black search icon at the leading edge, Red Hat Mono 500 1rem input.
- **Focus:** the field takes the 3px black outline at 3px offset (focus-within).
- **Error:** a polite live line under the field in 600 weight, prefixed "Error:"; the input gets aria-invalid.

### Buttons
- **Primary:** black fill and border, yellow Hind 700 1rem label, min height 48px, 20px horizontal padding, square.
- **Hover:** panel frame. **Disabled (busy):** 60% opacity with a progress cursor while the archive is asked.
- **Link-button:** a plain underlined text button (2px underline, 0.2em offset) for inline actions such as "try again".

### Navigation
- **Top band:** full-bleed sign black, min 56px. The wordmark (yellow pictogram square plus "Séance" in Hind 700 1.25rem yellow) sits left; site links and the sound toggle sit right in Hind 600 0.9375rem yellow. Current page and hover are underlined (2px, 0.2em offset); focus outlines switch to yellow inside the band.
- **Foot band:** full-bleed sign black, foot-text copy at 0.9375rem, yellow links.

### Sound Toggle
Hidden without JavaScript, off by default, announced through aria-pressed ("Sound: off" / "Sound: on"). When on, a two-note airport chime (sine, G5 784Hz for 0.6s, then C5 523Hz for 0.9s, 260ms apart, low gain) plays as the board settles; the walker adds a short blip on jump and a low one on trip.

## Do's and Don'ts

### Do:
- **Do** keep sign yellow as the page ground and put every route onward in a sign with a pictogram square on its leading edge.
- **Do** show state by inversion: yellow to black on hover and focus, and black signs to yellow; panel frame only for the button, which has no yellow state.
- **Do** keep icons as white strokes (2.6, square caps, mitred joins) in 44px black squares; reserve arrows for direction.
- **Do** set times, paths and URLs in Red Hat Mono, and everything else in Hind.
- **Do** keep at most one lead sign per group, and make the way home the first one.
- **Do** run lists of routes as unboxed sign rows between hairlines, under one 2px rule.
- **Do** stop the split-flap settle and the sign transition under prefers-reduced-motion, and keep sound off until the visitor turns it on.
- **Do** keep secondary text on yellow in ink-on-yellow, not in a grey.

### Don't:
- **Don't** round corners, add shadows, gradients or blur; the system is flat signage.
- **Don't** put greys on the yellow ground as surfaces; they belong inside black bands only.
- **Don't** add a hue for decoration. A further colour enters only with a wayfinding meaning it carries in real signage.
- **Don't** use loose glyph icons or emoji; an icon lives in a pictogram square (the field's search icon is the one bare exception).
- **Don't** set headlines, signs or prose in mono.
- **Don't** autoplay sound or motion that runs unseen.
