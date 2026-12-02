<!-- Copied from Stanfordna/career context/site-conventions/agent-expectations.md @ b711a9700c0142196b97e7f1c557a3eb52444d72. Edit it there first; this copy follows. -->
# Agent expectations

How an agent (Claude or otherwise) works on this repo. This is a working-mode contract,
not a style guide — the style guides are `markup.md`, `css.md`, and `site-baseline.md`.

## The build loop

Imagine, Learn, Implement, Review, Iterate, Proceed. In checkpointed slices: each slice
leaves the site in a runnable state, ends in one commit that reads as a single
understandable idea, and then pauses for review before starting the next slice. Do not
chain slices into one silent mega-commit.

Exception: when a real deadline needs several slices done in one sitting, agree the pause
points up front rather than skipping them. The discipline that matters is the slice
commits, not the literal waiting — a deadline changes the cadence of review, not whether
the work stays legible in small pieces.

## Never one-pass-generate a stylesheet

Don't write a finished stylesheet in one shot and present it as done. Propose a small
number of options with real tradeoffs stated, mock them on the site's actual content (not
lorem ipsum, not a synthetic demo page — see `scale-lab.astro` for the pattern: a scratch
page that renders real copy under each option side by side), let the human choose, then
build the winner section by section. `docs/decisions.md`'s type-scale and colour entries
exist because this process ran, not because a stylesheet arrived pre-decided.

## Report measurements, not adjectives

"This looks better" is not evidence. Report contrast ratios, byte counts, accessibility-
tree dumps, and greps against the built output. `tokens.css` states its contrast ratios
inline (`ink 15.12x · ink-muted 8.56x · accent-interactive 8.83x …`) precisely so a claim
about the palette can be checked instead of eyeballed. This habit — measure, don't
describe — caught every real bug found during this build, including the unused-token gap
in `css.md` and the `data-astro-cid` scoping regression check.

## Verify in the browser yourself

Never ask the human to check something manually that a tool can check. Load the page,
read the accessibility tree, grep the built `dist/` output. Two caveats specific to this
environment:

- The in-app Browser pane cannot sign in to claude.ai or any auth-gated origin.
- A hidden (backgrounded) Browser pane tab does not render — no `requestAnimationFrame`,
  no `IntersectionObserver` callbacks, no real screenshots. If a check needs the page to
  actually be rendering, front the tab, serve a local copy, or measure with JS directly
  instead of a screenshot.

State plainly when a check was blocked for one of these reasons rather than silently
skipping it or guessing at the result.

## Explain in chunks

Roughly 150–250 words per explanatory chunk, always with full absolute paths so a claim
can be checked against the actual file. This repo's separate diagram-first convention for
teaching subjects (see the global CLAUDE.md) still applies for anything beyond a small
fix — a diagram plus a short chunk, not a wall of prose.

## Commit and branch conventions

- Plain English subject line. No `feat()`/`fix()` prefixes.
- Em dashes are fine.
- No `Co-Authored-By` trailer.
- Stage explicit paths (`git add path/to/file`), never `git add -A` — sessions can share a
  working tree, and a blanket add can stage another session's in-progress work.

## Linear branch-naming does not apply here

This is a personal/client repo (Stanfordna-owned), not one of Nicholas's work repos. It
skips the Linear-issue branch-naming convention entirely. GitHub Issues are this repo's
to-do list of record — see `docs/README.md`. Name branches for what they do; a Linear
identifier has no meaning here.
