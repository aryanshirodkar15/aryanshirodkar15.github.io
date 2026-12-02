# aryanshirodkar15.github.io

Personal site. Plain HTML, CSS and JavaScript: no build step, served directly by GitHub Pages.

## Run locally

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Files

| File | What it does |
| --- | --- |
| `index.html` | All the content. Edit copy here. |
| `assets/styles.css` | Design tokens at the top (`:root`), then one block per section. |
| `assets/squircle.js` | Continuous-curvature ("squircle") corners for any element with class `sq`. Set `--r` for the radius; add `sq--line` for a hairline border. |
| `assets/main.js` | Scroll motion (GSAP ScrollTrigger). Native scrolling throughout; sticky CSS does the pinning. |

## Editing notes

- **Story chapters** are the `<li class="chapter">` items. `data-year` drives the rolling year counter; `data-place` drives the label under it.
- **Headings that animate in** have `data-words`. **Text that lights up as you scroll** has `data-light`.
- **Numbers that count up** use `data-count`, with optional `data-prefix` / `data-suffix`. Keep the final value as the element's text too, so it reads correctly without JavaScript.
- **Reduced motion** is respected: with `prefers-reduced-motion`, or if the animation library fails to load, the page renders fully static.

## Deploy

GitHub Pages serves a user site from a repository named exactly `aryanshirodkar15.github.io`. Push this folder to that repository's `main` branch, and the site goes live at https://aryanshirodkar15.github.io.
