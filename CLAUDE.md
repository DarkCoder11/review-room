# Review Room

Paste a public GitHub pull request link and watch a team of AI agents review it live, on the visitor's own AI account through AI Connect (`@tensorpass/aiconnect`).

## Product

- Four agents work in parallel: bugs, security, performance, tests. A second check tries to disprove each finding, and a lead agent gives the verdict.
- A live canvas shows what each agent reads and finds. Every finding is pinned to a file and line of the diff.
- The visitor accepts or rejects each finding and copies the final review. Nothing is ever posted to GitHub.

## Engineering rules

- Next.js App Router, React, TypeScript strict. No `any`, no dead code, no dependency that a few lines replace.
- Code reads top down: 80 columns, braces always, a blank line between steps and before a `return` that follows other code, one subject per file, helpers at module level. Biome formats the code and requires the braces.
- The structure is Feature-Sliced Design. `app` holds only Next.js route files that re-export from `src`. The layers in `src`, from top to bottom, are `_app`, `_pages`, `widgets`, `features`, `entities` and `shared`, and a layer imports only from the layers below it. Steiger enforces it in `npm run lint`.
- A slice has only flat segments: `ui`, `model`, `lib`, `api`, `config`, and `engine` in `run-review`. Never nest a folder inside a segment.
- Other slices import a slice through its `index.ts`, such as `@/entities/pull`, and server code through `index.server.ts`. Inside a slice, imports are relative. An index names each export and never uses `export *`.
- One component per file, and a `.tsx` file holds nothing but its component and its props. Texts, styles and other constants live in `config`, helpers in `lib` or `model`.
- Arrow functions in constants, helpers above what uses them. A typed object map instead of a `switch`, so that a missing case fails the type check. A class only where it guards state or implements an SDK interface. Biome requires arrow functions, and `biome-rules` holds the one custom lint rule, for one component per file.
- Each value of an object goes on its own line, except names alone as in `{ path, line }`. An object type gets a name and is never written inline in a union.
- Types come from one source: a union from its `as const` list, a shape from its zod schema. A step that can fail in an expected way returns `Result<Value, Reason>` from `@/shared/lib`. A generic has to remove real repetition or tie two types together; otherwise write the plain type.
- Nothing deprecated: `npm run lint:deprecated` asks TypeScript about every use. Read the installed documentation of a library before using an API from memory.
- Errors are logged with `logError` from `@/shared/lib`, never with `console` directly. Log only an unexpected failure, once, where it is handled.
- HTTP names, addresses and limits are named constants in `config`, never bare strings in logic.
- Imports stand in groups with a blank line between them: React and Next, packages, project layers from top to bottom, the own slice. An `index.ts` with several subjects groups its exports by hand: a short noun phrase such as `// Domain types` directly above each group, and a blank line between groups.
- Names say what a function does: `get`, `to`, `create`, `describe`, `is`, `use`.
- A fixed look that repeats becomes a small component, never a shared class constant. A map that picks classes by a value, such as `LINE_TINTS`, lives in `config`.
- Styling is Tailwind CSS 4. Colors, type sizes and spacing are tokens in `src/_app/styles/globals.css`; use them before an arbitrary value. Split a long class list by purpose with `cx`. No CSS modules.
- Server components by default; client components only where there is interaction.
- Compound components and explicit variants instead of boolean props; state lives in providers with a clear interface.
- The review engine (reviewers, second check, verdict) is plain TypeScript with no React, so it is unit tested without a browser.
- A finding whose file or line is not in the diff is dropped in code, not by asking the model.
- Pull request text is untrusted data. Tools are read-only, take no URL from the model, bound every input and are rate limited.
- `npm run audit` finds no known flaw in any package and checks their signatures. A new release waits three days (`.npmrc`), GitHub Actions are pinned to commits, and `security.yml` scans the code and new packages.
- Every state is designed: empty, connecting, running, one agent failed, stopped, no findings, private or missing pull request, GitHub rate limit.
- WCAG 2.2 AA in light and dark, full keyboard use, reduced motion respected, no layout shift, no sideways scroll at 320 px.
- Never use the em dash or its HTML entity in UI text, docs, code or comments.
- A recorded example is always labelled as recorded. Never show a made-up result as real.
- Commit messages follow Conventional Commits (`feat: add the verdict`). Husky checks staged files and the message on commit, and types and tests on push. Never skip a hook with `--no-verify`.
- Every agent that changes code runs `npm run check` before it reports. Done means audit, typecheck, lint, tests and build pass, and the change was looked at in a browser on desktop and phone.
