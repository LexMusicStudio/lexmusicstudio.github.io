# Responsive images

Run `npm ci` and `npm run images:optimize` from the website root. Node 20.3 or newer is required for local generation. GitHub Pages serves the generated files as static assets.

1. Add the original image under `assets/`, outside `assets/optimized/`. Use a lowercase, hyphenated filename. Keep the original file for future exports and sharing.
2. Add an entry to `image-config.json`. Give it a unique `id`, repository-relative `source`, an `outputDir` such as `albums` or `diary`, a layout `role`, candidate `widths`, and a WebP `quality`. An approved alternate crop can be entered as `cropSource` in a separate entry with its own ID. Check `sizesByRole` against the actual CSS if the layout changes.
3. Run the generator. Copy the entry’s `src`, `srcset` and `sizes` from `assets/optimized/manifest.json` into the new `img` tag. Set `width` and `height` to the manifest’s oriented source dimensions. Keep the correct alt text and translation key. Use `loading="lazy" decoding="async"` for below-the-fold artwork and `fetchpriority="high"` for the page hero.
4. Preview at mobile and desktop widths with browser cache disabled. Check the selected `currentSrc`, crop, fine detail, and network requests. Commit the original, config, HTML and generated variants together when ready to publish.

The generator caps candidates at the oriented source width and writes sRGB WebP files. It builds a complete replacement in a staging directory and replaces the previous set only after all sources finish. Files outside the managed output directory stay in place. A previous manifest defines which files the generator may replace. Review any unowned files before moving them out of the output directory.

If a forcibly terminated process leaves `assets/.image-optimizer-lock/`, confirm no generator is running and inspect it before removing a stale lock. If it contains `previous/` and `assets/optimized/` is missing, restore `previous/` first. The WebP encoder versions appear in the manifest alongside source SHA-256, dimensions and byte counts.
