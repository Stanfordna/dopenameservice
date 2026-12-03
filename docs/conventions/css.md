<!-- Copied from Stanfordna/career context/site-conventions/css.md @ b711a9700c0142196b97e7f1c557a3eb52444d72. Edit it there first; this copy follows. -->
# CSS conventions

## Two-layer tokens

`src/styles/tokens.css` splits every design value into two layers, and the split is the
whole point. Quoting its own banner:

> Layer 1 names pigments for WHAT THEY ARE. Nothing outside this file may use them.
> Layer 2 names them for the JOB THEY DO. Everything else uses only these.
>
> The reason is the bright-purple-and-yellow test: if the palette were ever replaced
> wholesale, layer 1 changes and not one selector anywhere else moves, because no rule
> ever said "turquoise" — they said "interactive". A token named for its colour is a
> rename waiting to happen; a token named for its role survives the redesign that a
> colour name would break.

The test for any new token: could you swap the entire palette without touching a single
selector outside `tokens.css`? If a rule anywhere else would need to change, a layer-1
name leaked into layer 2.

## Colour encodes function, not mood

`--accent-interactive` is for things that are ALIVE — they respond to you (links, focus
rings) or move on their own (the blinking cursor). `--accent-structural` is for things
that are FIXED — section labels, bullet marks, rules: permanent furniture, inert. This is
liveness, not clickability. From `tokens.css`:

> Note the rule is liveness, not clickability. The terminal cursor is turquoise despite
> being unclickable, because it blinks — it is the one animate thing on the page, and it
> would read as dead furniture in copper.

And the warning that makes it worth writing down:

> It only reads as a rule while it is never broken. One structural-coloured link and the
> signal is gone for the whole site.

The same two layers apply to type: layer 1 (`--face-mono`, `--face-sans`) names the actual
font faces; layer 2 (`--font-machine`, `--font-human`) names who is speaking — the
machine's short utterances (name, labels, dates, the cursor) versus the human voice
(prose, bullets, links).

## Global CSS is an import, not a `<style>` block

`BaseLayout.astro` imports the stylesheets in frontmatter:

```js
import '../styles/fonts.css';
import '../styles/tokens.css';
import '../styles/base.css';
```

not in a `<style>` block in the template. The distinction is load-bearing. A `<style>`
block in an `.astro` file is scoped — Astro rewrites its selectors to match only that
component's elements, emitting `body[data-astro-cid-…]` and similar. That's correct for a
genuine one-off (see `scale-lab.astro`, a scratch comparison page) and wrong for tokens the
whole site must share. A frontmatter import stays global and Astro still bundles and
inlines it at build time.

Regression check, run it after any layout change: `grep -c data-astro-cid dist/index.html`
should print `0`. If it doesn't, something that should be global got scoped.

Import order is deliberate and fixed: `@font-face` first, then tokens, then rules — nothing
can use a custom property before it is defined, and rules exist to spend tokens that must
already be there.

## Fonts are self-hosted

Never link Google Fonts (or any third-party font host) on a public site. `src/styles/fonts.css`:

> SELF-HOSTED, not linked from Google, and that is a content decision as much as a
> technical one: the splash claims this page ships "no framework runtime, no tracking",
> and a fonts.googleapis.com link hands every visitor's IP and referring URL to Google.

Concretely: variable woff2 files (one file spans the whole weight range — Google served
identical bytes for two different weight requests, which is how this was noticed), latin
subset only, `font-display: swap`, a real fallback stack in the layer-1 token so the
fallback doesn't look broken while the woff2 arrives, and `<link rel="preload">` only for
the faces that paint above the fold.

To get the files: hit the Google Fonts `css2` endpoint with a modern-browser user agent and
it responds with the latin-subset variable woff2 URLs directly — download those, don't
scrape a font-hosting mirror.

## No literal colours outside tokens.css

`src/styles/base.css` states this as a standing rule, not a style preference:

> Every value below is a var(). A literal colour in this file would be a bug — it is the
> thing tokens.css exists to prevent.

## Audit for unused tokens before calling a colour pass done

Declaring a token is not the same as spending it. `base.css`:

> Option C's rule only reads as a rule when BOTH sides are visible: turquoise for what is
> alive, copper for the fixed furniture around it. Until these existed, --accent-structural,
> --ink-muted and --rule were declared and spent nowhere, so the page showed half a system
> and looked merely tinted.

Three tokens sat unused in this repo before anyone noticed the page merely looked tinted
rather than intentional. Grep for every declared token's usage count before signing off on
a colour or type pass; a token with zero call sites outside `tokens.css` is a system that
looks finished but isn't.

## Provisional: multiple design directions (2026-09-10)

Not yet proven — first attempt is the quiet-cedar demo harness. When a site must render
under several design directions (a client wants to compare options, a demo harness flips
between looks), the switch lives in layer 2, keyed off data attributes on `<html>`
(`data-palette`, `data-type`). Layer 1 declares every direction's pigments once and never
moves — only which layer-2 names point at which layer-1 values changes per direction.
Write the default so a missing attribute still renders correctly:

```css
:root, [data-palette='x'] { --ground: var(--mineral-charcoal); }
```

Revisit this once it's actually been used on a second site.
