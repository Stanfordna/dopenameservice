<!-- Copied from Stanfordna/career context/site-conventions/site-baseline.md @ b711a9700c0142196b97e7f1c557a3eb52444d72. Edit it there first; this copy follows. -->
# Site baseline

The non-negotiable floor every page on a public site must clear, regardless of how far the
design goes beyond it. This is a checklist, not aspirational prose — a page that fails an
item here is not done.

## The floor

- Unique `<title>` and `<meta name="description">` per page.
- A canonical URL (`<link rel="canonical">`).
- A favicon.
- Open Graph tags and a social preview image, so a shared link doesn't render bare.
- A skip link as the first focusable element (`.skip-link` in `src/styles/base.css`).
- Visible `:focus-visible` states on every interactive element — never suppress the
  outline without replacing it.
- Correct heading order: exactly one `h1`, no skipped levels.
- Tested contrast: 4.5:1 for body text, 3:1 for large text and UI components. Don't
  eyeball this — measure it and record the ratio, the way `tokens.css` does.
- A real 404 page, not the framework's bare default.
- No horizontal overflow at a 320px viewport width.
- `prefers-reduced-motion` honoured, and motion is never load-bearing: if JavaScript is off
  or an animation never starts, the content it would have revealed is still visible.
- No third-party requests without a stated reason. Every outbound request (fonts,
  analytics, embeds) should be something you could justify in one sentence.

## Where this site stands today (verified 2026-10-20)

In the repo as of 2026-10-20 (re-verify against the live site after the next deploy):

- **Canonical link** on every indexable page, built from `Astro.url` + `Astro.site`.
- **Open Graph + Twitter card tags** (`twitter:card=summary`) from each page's own
  `title`/`description` props, verified present in both built pages.
- **A 404 page** (`src/pages/404.astro`) marked `noindex`, carrying no canonical or social
  tags — an error page should not claim a URL.

Still open:

- **No `og:image`.** Deliberately omitted until a real 1200×630 image exists in `public/`:
  a tag pointing at a missing file is worse than none, because crawlers cache the failure.
  When it lands, add the image tags and switch the card to `summary_large_image`.
- **Trailing slash.** Production answers both `/resume` and `/resume/` with a 200 and no
  redirect (checked with curl, 2026-10-20). The canonical tag decides which one search
  engines keep, so it must match the form the site's own links use (`/resume`).

## Astro specifics worth knowing

- **Per-page `<head>` metadata travels through a named slot.** `BaseLayout.astro` exposes
  `<slot name="profile-metadata" />`; a page passes content with `slot="profile-metadata"`
  in its own template (see the JSON-LD block in `index.astro` and `resume.astro`). That is
  for metadata only one page has. OG tags and the canonical link are different: every page
  needs them and they derive from what the layout already receives (`title`, `description`,
  the URL), so they live in `BaseLayout.astro`, built from props. The rule that matters is
  "never identical on every page", not "never in the layout".
- **`build.inlineStylesheets` is a delivery choice, independent of how CSS is authored.**
  `astro.config.mjs` sets it to `'auto'`: a stylesheet is inlined into a `<style>` tag while
  under ~4KB, and becomes a linked `/_astro/*.css` file once it grows past that. `'never'`
  forces every stylesheet to always be a linked file — switch to it if a strict
  Content-Security-Policy is ever added, since inline `<style>` needs `unsafe-inline` or a
  per-build hash and a linked file needs neither. This setting never changes how you write
  the CSS itself.
- **Direct `.md` import for one known file; content collections only for a folder.**
  `resume.astro` imports `../content/resume.md` directly and renders its `Content` export.
  Content collections exist to give a folder of files a queryable API and a schema — reach
  for one only when there's an actual folder of like-shaped documents, not for a single
  file.
- **`src/content.config.ts` is the Astro 7 location** for defining collections, and every
  collection needs an explicit loader (there is no more implicit folder-scan default).
- **The `file()` loader on a YAML object produces one entry per top-level key.** For a
  singleton document (site-wide settings, a single profile object) rather than a
  collection of many documents, that means the data nests under one key rather than being
  the collection itself — account for that when reading it back.
- **`render(entry)` is imported from `astro:content`**, not a method on the entry object.
- **`is:inline` scripts get no TypeScript and no bundling pass.** Astro leaves them exactly
  as written. Fine for inert JSON-LD data (see the `<script is:inline>` blocks in
  `index.astro` and `resume.astro`); wrong for anything that needs type-checking or
  imports.
- **Don't set `site` in `astro.config.mjs` until the domain exists and resolves.** It
  drives canonical URLs, sitemap entries, and OG URLs — setting it early just means
  shipping a false claim until the domain is live. (This repo's domain is live, so `site`
  is already set; a new project should wait.)

## Navigation menus: prefer the native `popover` attribute

For a dropdown or disclosure menu, reach for `popover="auto"` plus `popovertarget` before
`<details>` or a hand-rolled `aria-expanded` JS toggle. The browser supplies
`aria-expanded`, `Escape`-to-close, light-dismiss (click outside closes it), and focus
return for free — a hand-rolled toggle has to reimplement all four correctly. Two
mechanical rules when using it: the `popover` element must be the button's next sibling in
the DOM, and any `@starting-style` rule must be written after the `:popover-open` rule it
animates from, or the transition silently doesn't run.

This site has no such menu yet — record this now so the first nav dropdown doesn't
reinvent `<details>` from scratch.
