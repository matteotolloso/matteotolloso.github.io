# AGENTS.md

Personal academic homepage of Matteo Tolloso (PhD student, University of Pisa), served by GitHub Pages at https://matteotolloso.github.io from the root of `main`.

## Stack

Plain static site: one HTML page, one stylesheet, one script. No framework, no package manager, no build step, no tests. Whatever is committed to `main` is what goes live, so every push is a deploy.

```
index.html     # all page content: header, about, publications, experience, education, events, service, teaching, talks, schools, honors, projects, skills
css/style.css  # all styles; design tokens in :root
js/main.js     # footer year + the small Lennard-Jones cluster animated in the header
assets/        # mt.jpeg (profile photo); profile-placeholder.svg is currently unused
talks/uqmf/    # RPS @ NeurIPS 2026 oral deck (reveal.js, self-contained); a copy of talk/ from the mace repo, edit it there and re-copy
```

The only external dependency is the Inter font from Google Fonts.

## Running locally

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

Opening `index.html` directly also works, since there are no modules or fetches.

## Checking a change

There is no automated check, so verify in a browser:

- Desktop: a single centered column (max 760px), with the photo, name and links on the left of the header and the molecule canvas on the right.
- Mobile (≤768px): the photo and the (smaller) canvas share the first row, with name and links below; dated lists stack the date above the text.
- No errors in the console, and no horizontal scroll.

## Content

- **Stable URL:** `https://matteotolloso.github.io/assets/mt.jpeg` is linked from external profiles (e.g. the NeurIPS registration "Picture url"). Never rename, move or delete `assets/mt.jpeg`. To change the photo, overwrite the file in place or add a new file next to it.
- Site copy is in English. Code comments are mixed: the `P` parameter comments in `js/main.js` are in Italian. Match the language of the surrounding comments.
- All content lives directly in `index.html`. Escape `&` as `&amp;`.
- Facts come from Matteo's career knowledge base in `/raid/m.tolloso/curriculum/knowledge/` (profile, publications, experience, service). Don't add claims that aren't there. Follow its rules: under-review papers without venue, never list rejected submissions, mark future events as "upcoming" and update them once they've happened.
- The page is in English (`<html lang="en">`).

## Styling conventions

- Minimal, dark-only theme. Colors and radius are CSS custom properties on `:root` (`--bg`, `--text`, `--muted`, `--line`, `--accent` teal `#7cf3d3`, `--accent2` periwinkle `#9aa7ff`, `--radius`). Reuse them instead of adding new hex values.
- No cards, glass or background effects: plain typography, thin `--line` separators, accent-colored section headings and links.
- Breakpoints are `max-width: 1100px` and `max-width: 768px`, at the bottom of the file.
- Compact CSS style: `prop:value` without spaces is common. Match whatever the surrounding block does.

## Header animation (`js/main.js`)

A 7-atom 2D Lennard-Jones cluster (hexagon plus a central atom) drawn on the 120px `<canvas id="sim">` in the header, in reduced units.

- All tunables are in the `P` object, each with an Italian comment.
- Velocity Verlet with a Langevin thermostat, plus a weak harmonic spring towards the origin so the cluster stays in view. The view is centered on the center of mass.
- Clicking or tapping the canvas heats the cluster; the thermostat cools it back.
- With `prefers-reduced-motion` a single static frame is drawn.

## Git

- Short, lowercase commit messages, matching the history (e.g. `bio and profile pic`, `fixed on mobile`).
- `.DS_Store` is tracked by mistake. Don't commit new macOS metadata files.
