## Load home's rules first

If your context doesn't include the instructions from `Stanfordna/home` → `.claude/` (its
`CLAUDE.md` and `rules/`), attach it before working: `add_repo` Stanfordna/home, clone it as told,
then `register_repo_root`. Locally it's `~/.claude`. That's where the project rules, merge policy,
skills and session workflow live (`rules/projects.md`, `rules/project-registry.md`).

## Development

Use issue branches targeting main. Nicholas owns production and Home merge policy applies. Run the project checks documented in the README when available.
