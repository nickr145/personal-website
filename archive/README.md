# Archive

Old code that nothing in `src/` uses any more, kept out of the way in case we want it back. Nothing here is imported or built (`tsconfig` only covers `src/`).

- `components/Book.tsx`: the page-turn book (sections turned like newspaper pages). Dropped when the site went back to one scrolling page. Needs `legacy-styles.css` (the `.book-*`, `.sheet`, `.hinge`, `.spread` rules).
- `components/MapBackdrop.tsx`: the Marauder's Map backdrop behind the page (CSS: `.map-bd`).
- `legacy-styles.css`: every rule that was removed from `src/style.css` because none of its classes appear in `src/` (old front page, classifieds, old timeline, skills grid and education chips, page-turn controls), plus keyframes only those rules used.

To restore something: move the file back under `src/`, import it, and paste the matching rules from `legacy-styles.css` into `src/style.css`.

## Ink splatter easter egg
`components/EasterEgg.tsx` (grey flash plus ink blobs, ~2.3s) and its `.ink-*` CSS (end of `legacy-styles.css`). Replaced by the cat (`src/components/CatEgg.tsx`). To restore: move the file back, paste the CSS into `src/style.css`, and swap it for `<CatEgg>` in `src/app.tsx`.

## Contact owl
The owl that flew across Get In Touch once. Its SVG (in a comment) and CSS are at the end of `legacy-styles.css`. Replaced by the Golden Snitch (`src/components/Snitch.tsx`).
