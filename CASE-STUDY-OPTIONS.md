
Last updated 31 December 2026. Page: `/work/phoenix` in my portfolio.
Read this with `PORTFOLIO-CONTEXT.md`. If the two disagree about the case study, follow this file.

## Where things stand

- **In my project now:** option 2, "Undo my decisions", with the blue sun opening, the "Why I made them" list and the sun button at the end.
- **My feedback on it:** the idea is good, but using the switches feels weird.
- **Suggested next step:** option 1, which keeps the idea but lets scrolling do the work. I've seen a preview. The real code isn't written.
- **Decision:** not made yet. Ask me which option before writing code.

## What I like and don't like

**I like**
- Bold, moving design that shows my own thinking
- The idea of removing a decision and seeing the site get worse
- Seeing a preview before changing code

**I don't like**
- Plain text pages
- Photos as the main content
- Cards that all appear in the same way
- Toy-looking drawings of the car
- Anything that looks copied from the Phoenix site
- Controls that need explaining

## The story every option must tell

| Problem | My decision | Result |
| --- | --- | --- |
| The 3D car loaded slowly and left an empty screen | Loading screen | A phoenix fills the wait |
| The same 3D lagged on phones | Phone version | Phones start with 1 million pixels instead of 3 million, and lighter textures |
| Some devices can't run 3D | No-3D backup | A still picture appears and the page stays readable |
| Earlier cars could look alike in a plain list (check this reason with me) | Giant names | Each car stands in front of its own huge name |

**Credits**
- **Ary:** design direction, research and most of the build
- **Manan:** early ideas, the menu design and the hero background
- **Claude:** AI coding assistant during the build (confirm with me)

## Options

### 1. One decision at a time (recommended)

**Status:** preview made, not coded.

The section stays in place while you scroll. One device sits on screen and changes shape for each step.

| Step | Device | Problem shown first | Decision that lands |
| --- | --- | --- | --- |
| 1 | Laptop | Empty screen | Loading screen |
| 2 | Phone | The wheel stutters and covers the words | Phone version |
| 3 | Tablet | Empty dashed box | No-3D backup |
| 4 | Laptop | Works, but looks like any website | Giant names |

- Each step shows the problem for about half its scroll. Then the decision's name lands in huge letters and the device is fixed.
- The website gets better from step to step, starting empty and ending with the giant names.
- A "Hold to remove it" button takes the fix away while pressed. Letting go brings it back. It must work with mouse, touch and keyboard.
- People who never press it still get the full story.
- It replaces only the switches section. The opening, "Why I made them" and the ending stay.
- **Why it's better:** one place to look, nothing to learn.

### 2. Undo my decisions

**Status:** built and in my project.

- Four huge words are switches: Loading screen, Phone version, No-3D backup, Giant names. Switching one off crosses out the word.
- Three visitors show the effect: a laptop on a slow connection, a phone, and a tablet without 3D support.
- **Good:** proves why each decision matters.
- **Problem:** you press on the left and search for the change on the right. "Off means worse" also takes a moment to understand.

### 3. One lap

**Status:** preview made, not coded.

- A line draws a race track as you scroll, and the view follows a glowing point.
- Corners are problems: "Slow load" and "Phones lag". The pit stop is the fixes. The finish opens the live site.
- At the end the view pulls back to show the whole lap.
- **Good:** fun to scroll, with a clear story.
- **Risk:** racing themes are common, so the drawing must be excellent.

### 4. Colour takeover

**Status:** preview made. The opening is already used in option 2.

- The homepage sun grows, turns Phoenix blue and fills the screen.
- Huge statements follow one at a time, each with a new background colour and a short moving clip.
- **Good:** the quickest to read, and very confident.
- **Needs from me:** about four short screen recordings of the Phoenix site.

### 5. X-ray

**Status:** preview made, not coded.

- The finished design fills the screen. The cursor is a round lens that shows the grid, spacing and loading order underneath.
- On phones you drag the lens.
- **Good:** shows design and engineering together.
- **Risk:** people may play with it and miss the story.
- **Needs from me:** the real grid and spacing from the site.

### 6. The live site inside the page

**Status:** simple sketch only.

- My real website runs in a window, and scrolling moves it from page to page.
- **Good:** shows the exact design.
- **Risk:** heavy on phones, because it loads a second website.

### 7. Four things to play with

**Status:** simple sketch only.

- Four small hands-on pieces: the loading screen, battery, garage and headline text.
- **Good:** quick to explore.
- **Risk:** less of a story.

## Already rejected: don't suggest these again

| Version | Why I rejected it |
| --- | --- |
| Text page with headings | Looked like plain text |
| Photo page | Photos aren't cool enough for this |
| Drawn toy car that comes apart | Looked like a toy and was missing too much |
| Real 3D car and battery copied from the team site | Looked like parts taken from the other project |

## Design rules

- Keep the homepage sun as the link between the two pages.
- Phoenix colours: navy `#061a2b`, deep blue `#0a2740`, ice blue `#7fdcf0`, blue `#3f7bff`, cream `#fff3df`
- Orange comes from the lamp theme: `var(--sun-a)` and `var(--sun-b)`
- Big text is Archivo, weight 900, width 62, in capitals.
- All artwork is drawn fresh in code: the racing wheel, the phoenix made of seven strokes, and the outlined names.
- The first screen must say what the project is, my role, and link to the live site.
- Everything must work on phones, with a keyboard and with reduced motion.
- Only use facts I can confirm.

## Files in the project now

| File | What it does |
| --- | --- |
| `src/app/work/phoenix/page.tsx` | Text, "Why I made them", credits, ending |
| `src/app/work/phoenix/Takeover.tsx` | Opening where the sun turns blue |
| `src/app/work/phoenix/Playground.tsx` | The switches, and the wheel, phoenix and mini website drawings |
| `src/app/work/phoenix/page.module.css` | All styles |

For option 1, reuse the drawings in `Playground.tsx`. For any new option, keep `Takeover.tsx` unless I say otherwise.

## What good case studies do

- Each project gets its own page idea, not one shared template (Stas Bondar: https://stabondar.com)
- A colour change marks the move into a project (Gabriel Contassot: https://gabrielcontassot.com)
- Small working demos prove skill better than claims
- Many people only skim at first, so the problem and the solution must be clear quickly

## Message to start a new chat

> Read PORTFOLIO-CONTEXT.md, CASE-STUDY-OPTIONS.md and portfolio.txt. We're choosing the direction for my Phoenix Racing case study. Tell me in a few lines where we stopped, then ask me which option I want.