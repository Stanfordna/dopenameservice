<!-- Copied from Stanfordna/career context/site-conventions/client-managed-content.md @ b711a9700c0142196b97e7f1c557a3eb52444d72. Edit it there first; this copy follows. -->
# Client-managed content

**PROVISIONAL — decision pending, not yet proven on a real build.** This is a survey of
options, not a locked convention. Revisit and rewrite this file once the forest-therapy
site has actually put one of these in front of a non-technical client.

## The substrate is fixed regardless of editor

Content as Astro content collections — Markdown or YAML files under `src/content` — is the
CMS-agnostic substrate. Whatever editor a client uses sits on top of that substrate;
switching editors later should never touch the content itself, only how it gets written.
Decide the collection shape (per `site-baseline.md`'s content-collection notes) before
picking an editor, so the editor choice stays reversible.

## Options considered

**Keystatic** (verified against its own docs 2026-09-10). The Astro integration requires
`@astrojs/react` and injects `/keystatic/*` and `/api/keystatic/*` routes marked
`prerender: false` — which means the site needs a server adapter the moment Keystatic is
added. A static-output build can include non-prerendered routes once an adapter is
installed; "hybrid" is no longer a distinct output mode in current Astro; installing an
adapter is what unlocks mixing static and server routes. Local storage mode runs entirely
in `astro dev` with no GitHub App needed. GitHub mode (what production actually needs)
requires registering a GitHub App on the client's own GitHub account. Cost to weigh: this
site currently ships zero framework integrations and zero adapter; Keystatic means adding
React and a server adapter to a site that was deliberately static.

**Pages CMS.** A hosted editor: content lives in a `.pages.yml` config file in the repo,
and nothing gets added to the site itself — no new routes, no adapter, no React. The
tradeoff is depending on a third-party hosted service for the editing experience; if that
service goes away or changes its terms, the editing UI goes with it (the content itself,
being plain files in the repo, is unaffected).

**GitHub's own web editor.** Zero infrastructure of any kind — no integration, no adapter,
no third-party service. The cost is entirely on the client's side: they have to learn that
"commit" means "save," and get comfortable with GitHub's UI for editing a Markdown file
and opening what is functionally a save action.

## What to decide, and when

Don't pick an editor speculatively. The forest-therapy site is the first real test of
"does a non-technical client actually need to edit this without an engineer in the loop."
If the answer turns out to be no — an occasional edit request handled by whoever built the
site is fine — the GitHub web editor is enough and nothing else here is worth adding. If
the answer is yes and it needs to feel like a real interface, weigh Keystatic's
infrastructure cost against Pages CMS's third-party dependency before defaulting to
either. Update this file with the actual answer once one has been tried, and demote
whichever options weren't chosen to "considered and rejected, here's why."
