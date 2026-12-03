<!-- Copied from Stanfordna/career context/site-conventions/markup.md @ b711a9700c0142196b97e7f1c557a3eb52444d72. Edit it there first; this copy follows. -->
# Markup conventions

Native elements carry meaning. Custom elements carry names. That split is the whole rule
this file exists to defend — everything below is a consequence of it.

## The rule

A custom element replaces the anonymous `<div>` and the `class` attribute standing in for
a name. It never replaces a native element that already carries semantics. From
`src/pages/index.astro`:

> CUSTOM elements (site-hero, hero-section, type-cursor) carry NAMES. The browser gives
> them no meaning at all; they are invisible to a screen reader. What they replace is not
> a native element — it is the anonymous `<div>` and the class attribute standing in for a
> name. `<hero-actions>` says what the box is; `<div class="hero-actions">` only says what
> to look it up under.

## The shape

`<named-box><native-element>content</native-element></named-box>`. The box gets the name,
the native element inside it gets the meaning. Worked example from the repo:

```html
<hero-tagline>
  <p>Full-Stack Engineer — Denver, CO</p>
</hero-tagline>
```

The rejected attempt lived here first: text sat directly inside `<hero-tagline>` and
`role="paragraph"` stood in for what `<p>` already does. It worked, but reaching for ARIA
to imitate an element you could have used is backwards — ARIA patches elements that have
no native equivalent, and `<p>` is the native equivalent. The other tempting fix,
promoting the tagline to `<h2>`, would have been the real error: that invents a document
section with no content in it. One line of prose does not get a heading.

## Roles are earned, not default

A custom element gets no role by default. It earns one only when a page has several named
regions a user needs to jump between. `site-hero` on the splash gets none, because `<main>`
already bounds and names that content — a role there would announce the same block twice.
`hero-actions` deliberately is not a second `<nav>`, for the same reason: `BaseLayout`'s
`<header>` already owns the navigation landmark, and a rival one pointing at the same two
links makes the landmark list worse, not better. Duplicate landmarks are a cost, not a
safety margin.

## Every custom element needs a display

Unknown elements are `display: inline` until you say otherwise. `src/styles/base.css`
declares every custom element the site authors in one block, rather than scattering
`display` rules across scoped per-page styles:

```
site-hero,
hero-tagline,
hero-now,
hero-section,
hero-actions,
resume-page,
resume-header,
resume-body {
  display: block;
}
```

Add a new custom element to that block the moment you introduce it. An element with no
display rule is a bug waiting to be noticed as a layout glitch.

## Decorative characters live in CSS

The blinking cursor after the name is not text. It is `type-cursor::after { content: '_' }`
in `src/styles/base.css`, on an element marked `aria-hidden="true"` in the markup. Two
locks, not one: CSS content never enters the document text, so it can't be selected,
copied, or read by a screen reader, and `aria-hidden` covers the element itself in case
something still finds it. Any purely decorative character — cursors, dividers, ornamental
glyphs — gets the same treatment. Never type a decorative character into prose content.

## Measure the accessibility tree before styling

Write structure first. Then check the accessibility tree — not the rendered page — before
a single rule of layout or color goes in. Unstyled is the only state where the document and
its meaning are provably the same thing; once CSS starts reordering and hiding things, a
"looks right" page can still have a broken tree underneath.

What to check, every time:
- Exactly one `banner` (header), one `main`, one `contentinfo` (footer) landmark.
- Exactly one `h1` per page.
- A heading outline with no skipped levels (h1 to h2 to h3, never h1 to h3).
- Every landmark that repeats (nav, in particular) has a name — `aria-label` — so a screen
  reader user can tell two navs apart. `BaseLayout`'s header nav uses `aria-label="Site"`.

Get this in place with the plainest possible HTML before reaching for a single CSS rule.

## Lists keep their marker

Bulleted lists use the browser's native `::marker`, styled with a token, rather than a
pseudo-element standing in for a bullet. From `src/styles/base.css`:

> Bullet marks are furniture too. `::marker` styles the browser's own bullet, so the list
> keeps its native semantics — no pseudo-element standing in for one.

If you find yourself hiding `list-style` and drawing a bullet with `::before`, stop —
you've reinvented `::marker` with worse semantics.
