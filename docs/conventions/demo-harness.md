<!-- Copied from Stanfordna/career context/site-conventions/demo-harness.md @ b711a9700c0142196b97e7f1c557a3eb52444d72. Edit it there first; this copy follows. -->
# Demo harness: how I run a site build for a client

First used 2026-09-10/11 for a friend's forest-walk site (`~/Projects/quiet-cedar`). This is the
working method for any site where the client has not yet chosen a look.

## Before the first meeting

- **Measure the references, do not eyeball them.** For every site the client likes, read the
  live page in a browser: what built it (`meta generator`, asset hosts), heading and body typefaces
  and their real pixel sizes, the palette as served, nav item count and whether the menu animates,
  whether scroll reveals exist and whether they respect reduced motion, and body-text contrast.
  Two of four references failed the 4.5:1 body-text floor; that becomes the pitch.
- **Build a private walkthrough page** (a Claude Artifact) to go through in the meeting instead of
  slides: one card per reference with the client's points, my observations, a type sample at real
  size, swatches, and one Keep line and one Skip line. Then what the liked sites share, where ours
  does better, how the client will edit content in plain language (no product names), a tickable
  list of decisions only the client can make, and a timeline. A 20px sticky strip of section links,
  nothing busier. Verbose is the failure mode; cut.
- **Only quote the client verbatim when I have the exact words.** Everything relayed second-hand is
  labelled as a summary. Never fabricate a quote.

## The harness

- **Presets, not a matrix.** `src/presets.ts` holds `activePreset` and a small record of coherent
  directions; each fixes nav, hero, type pairing, palette and motion. Change one word, the dev
  server reloads. The axes exist so one field can be nudged mid-conversation; they are not exposed
  as a combinatorial UI. Losing presets are deleted, not kept.
- **The top of presets.ts is the options manual:** every axis, every value, what it looks like,
  and the file it lives in. If I cannot tell what can be swapped by reading that header, the
  header is wrong.
- **Variants are separate component files chosen by a typed map** (`Record<Preset['nav'], …>`),
  so a losing variant is one `git rm` and a missing file fails `astro check`. Variant components
  carry no scoped `<style>`; styling is global, keyed off `data-*` attributes on `<html>`.
- **Palette and type switch in token layer 2** (`[data-palette]`, `[data-type]` rebind roles);
  layer 1 declares every direction's pigments once and never moves.
- **Content is CMS-agnostic from day one:** YAML singleton + Markdown collections under
  `src/content/`, so the editor decision (Keystatic / Pages CMS / GitHub editor) stays open.
- **Everything is labelled placeholder** while `site.yaml` says `demo: true`: a visible banner,
  `placeholder: true` in frontmatter, testimonials attributed "— placeholder", credential badge
  reading "pending". CC0 photos from Wikimedia Commons, credited in `public/images/CREDITS.txt`.
- **Copy is written to the client's constraint** before it is styled. For the forest site:
  invite / notice / slow down, never treat / heal / clinical claims.
- **Serve on the LAN for the meeting** (`astro dev --host`) so both phones can open it; the
  `dev` stack manager entry runs a foreground wrapper because Astro 7 daemonizes `astro dev`.
- **Repo is a placeholder codename** (Docker-style, e.g. `quiet-cedar`) until the client names the
  business; repo name becomes the domain. Local only, no remote, until the client has a GitHub
  account; ideas live in `docs/ideas.md` until then.

## Slice discipline under a deadline

Slices still end in one commit each (scaffold; semantic markup unstyled, accessibility tree
measured; tokens and type; layout and nav; motion and contact). When several must land in one
sitting, agree the pause points up front instead of skipping them.
