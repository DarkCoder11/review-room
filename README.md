# Review Room

Paste a link to a public GitHub pull request and watch four AI reviewers read it live, on your own AI account. They look for bugs, security problems, slow code and missing tests. A second check tries to disprove every finding, and a lead turns what is left into one verdict. You accept or reject each problem and copy the review.

Nothing is ever posted to GitHub.

**Try it at [review-room-ai.vercel.app](https://review-room-ai.vercel.app).**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/recorded-review-dark.webp">
  <img src="docs/recorded-review-light.webp" alt="A recorded review: a pull request link is pasted, four reviewers read the files, five findings are checked, and the lead puts a buffer that is reused too early at the top. The problem is accepted, the review is copied, and the finding is shown on line 54 of the diff.">
</picture>

_This is a recording of a real review of [honojs/hono 5205](https://github.com/honojs/hono/pull/5205), made on 29 December 2026 with GPT-6.2-Sol. The answers and their timing are replayed as they came. The review took 2:04 minutes, and that part is shown eight times faster. The first problem is a real bug that hono fixed later in [5239](https://github.com/honojs/hono/pull/5239)._

## How a review works

```mermaid
flowchart LR
  link[Pull request link] --> bugs[Bugs] & security[Security] & performance[Performance] & tests[Tests]
  bugs & security & performance & tests --> check[A second check of each finding]
  check --> lead[The lead joins and ranks them]
  lead --> you[You accept, reject and copy]
```

1. **Four reviewers work at the same time.** Each has its own instructions and reads the pull request through read-only tools.
2. **Every finding is tested.** A new conversation, which sees only the finding and the code, tries to disprove it. If this check cannot finish, the page and the copied review say so.
3. **The lead gives the verdict.** It joins findings with the same cause, ranks them and writes a short conclusion.
4. **Code enforces the rules.** A finding on a line outside the diff is refused, and the lead has to name every finding exactly once. Neither depends on the model behaving well.

If one reviewer fails, the others carry on and the page gives the reason. If the connection drops for a moment, the reviewer asks again.

## How it uses AI Connect

The site has no AI key and pays for no answers. [AI Connect](https://github.com/tensorpass/aiconnect) runs every conversation on the visitor's own account, through AI Wallet or an OpenRouter sign in.

- **Many conversations, one account.** `runConversation` runs once for each reviewer, each check and the lead. A session of our own waits for a free place when the wallet is busy.
- **Tools over MCP.** Each pull request has its own stateless MCP server at `/api/mcp/owner/repo/number`.
- **Live text.** `onText` feeds a small store outside React state, so a new word redraws one paragraph and not the page.
- **Untrusted text.** The guard puts pull request text in marked envelopes, so that instructions hidden in it are read as data.

## Run it

You need Node.js 24 and an AI account in [AI Wallet](https://tensorpass.app).

```bash
npm install
npm run dev
```

Open http://localhost:3000. Both settings in [`.env.example`](.env.example) are optional. Without `GITHUB_TOKEN`, GitHub allows 60 requests an hour, which testing uses up quickly.

`npm run check` runs the package audit, the linters, the type check, the tests and the build.

## Security

- The tools only read. The address of the pull request is fixed on the server, so a model cannot point them anywhere else.
- Every input has a size limit, and requests are limited for each visitor.
- A Content Security Policy lets the page talk only to itself and to the visitor's AI account.
- The copied review is escaped, so that a name or a number in it does not notify anyone or create a link on GitHub.

## Code

The code follows [Feature-Sliced Design](https://feature-sliced.design), and a linter checks the borders between the layers. The review engine in [`src/features/run-review/engine`](src/features/run-review/engine) is plain TypeScript without React, so its tests need no browser. Page tests run the real page, the SDK and the tools with a scripted model.

Built with [Claude Code](https://claude.com/claude-code). The rules it had to follow are in [`CLAUDE.md`](CLAUDE.md).

Released under the [MIT license](LICENSE).
