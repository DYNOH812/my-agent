# AI Rules for my-agent

These rules guide AI-assisted changes in this repo. Keep them short, high-signal, and enforceable.

1. Prefer small, composable functions over large multi-purpose ones; name functions with verbs.
2. Surface parameters explicitly; avoid hidden globals and implicit env reads inside helpers.
3. Fail fast with actionable error messages; never swallow errors without context.
4. Respect types: no `any` unless unavoidable; add minimal, clear types for public APIs.
5. Keep CLI ergonomics: subcommands must support `--help`, defaults, and non-interactive use.


