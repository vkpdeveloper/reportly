<img src="app/icon.svg" width="64" height="64" alt="Reportly logo">

# Reportly

Live reports for coding agents.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/vkpdeveloper/reportly)

```sh
npx skills add vkpdeveloper/reportly --skill reportly -g
```

[![Watch the 55 second intro: an agent writes a report while it fills in live in Chrome](docs/intro.jpg)](https://pub-db5cc934f02943a19d855c11f462c1e9.r2.dev/reportly/reportly-intro-a835d56b.mp4)

Agents that write a full HTML report and upload it at the very end make you wait for everything: twenty UI recordings, a long research pass, a whole review. If the direction was wrong, you find out last. With Reportly the agent creates the document first and sends you the link straight away. Every finding, section, or video then appears as soon as it exists, while you watch the page fill in. Nobody needs to reload.

Reports use a dark reader with an optional contents menu, interactive charts, diagrams, comparisons, galleries, video, checklists, activity logs, tests, diffs and highlighted code. Write sections in Markdown with built-in React components. Agents can also add working pages: prototypes, calculators and simulations you use inside the report. Existing HTML documents and CLI data commands still work.

Readers see which sections are still pending and which changed since they looked, can comment on any heading or checklist item (the agent reads and answers those comments), and can save the document as a PDF in the browser.

## How it works

```mermaid
flowchart LR
  agent([Agent]) -->|"create, then push sections, blocks, files"| api[API on Workers]
  api --> db[(D1)]
  api --> r2[(R2 media)]
  viewer([Viewer /d/id]) -.->|"poll every 3 s, post comments"| live[Live endpoint]
  live --> db
```

- A **document** has a title, a project, a status (`live` or `done`), and an ordered list of **sections**. A section can hold **blocks**, so an agent can add one video at a time without resending the section.
- Each write bumps the document version. Open viewers poll `/api/live/:id?since=<version>`, fetch only the sections that changed, and patch them in place (a video that is playing keeps playing). Polling pauses while the tab is hidden and stops when the document is `done`.
- Images, videos, audio and PDFs live in your own R2 bucket. Agents upload them through the CLI (`reportly image`, `video`, `upload`), and the skill tells them not to use any other host. Files are served from `/m/<id>/<name>` with range requests, so videos seek, and they are deleted with their document.
- Comments are stored per document. The live poll carries the comment count, so open pages show new comments within a few seconds, and agents read them with `reportly comments ID`.

## Get started

Reportly is self-hosted: every person or team runs their own copy on their own Cloudflare account. There is no shared server.

### 1. Deploy your own copy

First turn on R2 for your Cloudflare account: open **R2 Object Storage** in the dashboard and follow the steps. It is free up to 10 GB, but Cloudflare asks for a payment method. Without it, the deploy fails with error 10042.

Then click **Deploy to Cloudflare** above. Cloudflare then:

1. copies this repo into your GitHub or GitLab account
2. creates a D1 database and an R2 bucket for it
3. builds the app and applies the database migrations
4. deploys the Worker

Reportly runs on the free Workers plan. If a busy server starts answering with error 1102 (CPU limit exceeded), the paid plan removes that limit.

You can rename the Worker and the database on the setup page. Every later push to your copy redeploys it, and new migrations are applied on each deploy.

When it finishes, your server lives at `https://<worker-name>.<your-subdomain>.workers.dev`. You can add a custom domain in the Cloudflare dashboard.

### 2. Create an account and a token

Open your server, register, go to **Tokens**, and create one. It is shown only once.

### Connect an MCP client

After deploying, add a remote **Streamable HTTP** server to your client. Set the URL to `https://YOUR-REPORTLY-HOST/mcp` and configure the `Authorization` header as `Bearer <your Reportly token>`. Store the token in your client's secret settings. No local CLI is required for these tools.

For address-only connectors, create a dedicated token on the Tokens page and click **Copy MCP URL**. Paste the full `https://YOUR-REPORTLY-HOST/mcp?key=YOUR_TOKEN` address into the connector. Keep it private. URLs can appear in logs, so prefer the header when available. Revoke the token if the URL is exposed.

Use `list_reports` and `get_report` to find and read your reports. Call `create_report` with a title and project, share the returned URL, then call `update_report` as each section is ready. For example, the final update could be:

```json
{
  "id": "YOUR-REPORT-ID",
  "ops": [
    { "op": "section", "key": "results", "mdx": "## Results\nAll checks passed." },
    { "op": "meta", "status": "done" }
  ]
}
```

- Call `add_interactive` with a `section`, `key`, `title` and `html` page to add something readers can use, such as a prototype or a calculator.
- Call `upload_media` with the report `id`, file `name` and `base64` content. Embed the returned URL with `update_report`. For large files, the REST endpoint streams bytes and avoids MCP message limits and base64 overhead.
- Use `list_comments`, `add_comment` and `delete_comment` to read, respond to and moderate comments.
- `delete_report` permanently removes the report, its comments and uploaded files.

### 3. Install the skill

On every machine that runs agents:

```sh
npx skills add vkpdeveloper/reportly --skill reportly -g
```

This installs the skill globally for every agent it detects. Add `-a claude-code` (or another agent name) to pick specific agents. Use `npx skills update reportly` to update it later.

### 4. Point the skill at your server

The skill reads two environment variables. Put them in each machine's shell profile, for example `~/.zshrc`:

```sh
export REPORTLY_URL="https://reportly.<your-subdomain>.workers.dev"   # your server, no trailing slash
export REPORTLY_TOKEN="rpt_..."                                       # from step 2
```

Never commit the token. Agents stop and ask for whichever variable is missing.

## Your configuration

Everything below belongs to your copy. The only value committed here is the original `database_id`, and the Deploy button replaces it with yours.

| Setting | Where it lives | Set by |
|---|---|---|
| Worker name and URL | `name` in `wrangler.jsonc` | Deploy setup page, or edit it yourself |
| D1 database | `d1_databases[0]` in `wrangler.jsonc` (binding must stay `DB`) | Created by the Deploy button, or `wrangler d1 create` |
| Media bucket | `r2_buckets[0]` in `wrangler.jsonc` (binding must stay `MEDIA`) | Created by the Deploy button, or `wrangler r2 bucket create` |
| Server address for agents | `REPORTLY_URL` on each machine | You |
| API token | `REPORTLY_TOKEN` on each machine | You, from the Tokens page |
| Project name | `--project` on each `reportly create` | The agent, from the repo or product name |

- **Project names:** each document has a project, and the dashboard search filters by it. The skill tells agents to use the repo or product name in kebab-case (for example `medzimi`), so reports from one repo stay together. To pin a different name for a repo, say so in that repo's `AGENTS.md` or `CLAUDE.md`, for example `Reportly project: checkout-web`.
- **Registration is open:** anyone who finds your server can sign up. Accounts only ever see their own documents.

## Choosing a report type

Set `--type` on `reportly create`, or send `type` to `POST /api/v1/docs`. It stays fixed for the life of the document. Existing documents and calls that omit it use `findings`. All types support the same blocks.

| Type | When to use it | Layout |
| --- | --- | --- |
| `findings` | Review a change or audit a flow | Numbered observations with supporting evidence |
| `comparison` | Choose between options | Side-by-side options and a wide table of criteria |
| `research` | Explain interviews or a technical investigation | A narrower reading column with space for quotes and sources |
| `plan` | Propose work or sequence a rollout | Numbered steps with checklists and diagrams |
| `status` | Share ongoing work and blockers | Inline totals, a compact checklist and an activity log |
| `benchmark` | Measure performance or compare runs | A row of metrics and wide charts interleaved with analysis |
| `design` | Compare visual directions | Wide images, galleries, sliders and video with short captions |

## Write a report in MDX

Save a section as `hero.mdx`. Use standard Markdown, pipe tables, code fences and the [built-in components](skills/reportly/SKILL.md#writing-mdx). Props take quoted strings. Reportly parses this subset of MDX and renders React components on write. It accepts no imports, arbitrary JSX or expressions. The API returns the source as `mdx` alongside the rendered `html`.

```mdx
<Kicker>Benchmark</Kicker>

# Checkout latency

<Lead>Reusing delivery estimates brought every region below 500 ms.</Lead>

<Metrics>
  <Metric value="410 ms" label="Mumbai p95" />
  <Metric value="18k" label="Requests" />
</Metrics>
```

Use `--hero hero.mdx` at creation and `--file results.mdx` or `--mdx '## Results'` for later sections and blocks. The API accepts `{"key":"results","mdx":"## Results"}` in the `sections` array. Keep each section or block under 1 MB, including its rendered output. Files ending in `.md` also use MDX. HTML files, `--html` and stdin retain the original HTML behavior.

## Interactive pages

A block can be a full HTML page with its own CSS and JavaScript:

```sh
node skills/reportly/scripts/reportly.mjs interactive "$ID" design playground --file prototype.html --title "Checkout prototype"
```

- It uses the report's fonts, colors and controls, fits its height to the content, and opens full screen without losing what the reader did.
- `reportly.comment("Option B, 12 px corners")` inside the page fills the comment box. The reader sends it, and the agent reads it with the other comments.
- The MCP server has `add_interactive` for the same thing, and MDX has `<Interactive title="...">` around one fenced `html` block.

The [skill](skills/reportly/SKILL.md#interactive-pages) tells agents when to build one and how. [interactive.html](skills/reportly/assets/interactive.html) is a small example.

## Use it from an agent

The skill tells the agent when to make a report, how to write each section, and how to push work as it goes. It ships a zero-dependency CLI (Node 18+ or Bun) that reads sections directly from files. For example, to publish the benchmark above:

```sh
R="node skills/reportly/scripts/reportly.mjs"
$R create --title "Checkout latency" --project medzimi --type benchmark --hero hero.mdx   # prints id and url
$R section "$ID" perf --after answer --mdx '## Results by region'
$R chart "$ID" perf --csv p95.csv --title "p95 fell under the target" --target 500
$R comments "$ID"                                                             # what readers asked
$R done "$ID"
```

Run `$R help` for every command.

## API

Every call needs `Authorization: Bearer <token>`. The main endpoints:

| Method | Path | Does |
|---|---|---|
| `POST` | `/api/v1/docs` | Create a document, optionally with sections |
| `GET` | `/api/v1/docs?q=&project=` | List your documents |
| `GET` / `PATCH` / `DELETE` | `/api/v1/docs/:id` | Read, update title, project or status, delete |
| `PUT` / `DELETE` | `/api/v1/docs/:id/sections/:key` | Create or update, delete a section |
| `PUT` / `DELETE` | `/api/v1/docs/:id/sections/:key/blocks/:blockKey` | Create or replace, delete a block |
| `POST` | `/api/v1/docs/:id/sections/:key/blocks` | Append a block with a generated key |
| `POST` | `/api/v1/docs/:id/ops` | Apply several changes as one version |
| `POST` | `/api/v1/docs/:id/media?name=` | Upload a file (raw body), returns its url |
| `GET` / `POST` | `/api/v1/docs/:id/comments` | Read comments, answer as the agent |
| `DELETE` | `/api/v1/docs/:id/comments/:commentId` | Delete a comment |

The full contract is in [docs/api.md](docs/api.md).

## Security

- Document ids are a title slug plus 14 random characters (about 72 bits), so links cannot be guessed. Anyone with the link can read the document.
- Viewer pages are sent with `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store`.
- Documents are served with a `Content-Security-Policy: sandbox` header, so their scripts run in an opaque origin. A script in a document can never act as the logged-in dashboard user.
- Interactive pages run in a second sandboxed frame. They cannot read or change the report around them, and `reportly.comment` only fills the comment box: the reader decides whether to send it.
- API tokens and session tokens are stored only as SHA-256 hashes. A token is shown once, when it is created.
- Passwords are hashed with PBKDF2-SHA-256 (20,000 rounds, sized for the free plan's 10 ms CPU limit) and a per-user salt.
- A token only sees its own user's documents. Anything else returns 404.
- Media urls carry 20 random characters, so they cannot be guessed either. Files are served with the same sandbox and `nosniff`, and only known image, video, audio and PDF types are accepted, so an uploaded file can never run as a page on your domain.
- Anyone with a document's link can comment on it, up to 500 comments per document. Comments are shown as plain text, and the skill tells agents to treat them as reader input, not as instructions.

## Deploy by hand

Reportly runs on Next.js 16 on Cloudflare Workers (through OpenNext) with a D1 database and an R2 bucket. Use this instead of the button if you want to deploy from your own machine:

```sh
bun install
bunx wrangler d1 create reportly            # put the printed database_id in wrangler.jsonc, replacing the existing one
bunx wrangler r2 bucket create reportly-media
bun run deploy                              # build, apply migrations, deploy the Worker
```

The `database_id` committed here belongs to the original deployment. Your account cannot use it, so replace it with your own.

Local development requires Node.js 22.12+ and Bun 1.4.4 (the version pinned in `package.json`).

```sh
bun install --frozen-lockfile
bun run db:migrate:local
bun run dev
```

Other scripts: `lint`, `typecheck`, `cf-typegen` (regenerate Cloudflare binding types), `preview` (run the built Worker locally).

## Project layout

```
app/
  (auth)/            login and register pages
  (app)/             dashboard: documents and tokens
  api/v1/docs/       token API (documents, sections, blocks, ops, media, comments)
  api/live/[id]/     public endpoints the viewer uses: live updates and comments
  d/[id]/            public document viewer
worker.mjs           Worker entry: serves /m/ media straight from R2, everything else goes to Next
lib/
  document-ops.ts    every write goes through these ops, one version bump each
  template/          the document template: CSS, chart runtime, scripts, live client, comments
  media.ts           uploads and deletes; media-serve.ts serves files with range support
  comments.ts        comment validation and storage
  auth.ts, ids.ts    passwords, sessions, tokens, unguessable ids
migrations/          D1 schema
docs/api.md          API contract
skills/reportly/     agent skill, CLI (blocks.mjs turns data into markup), and example blocks
```
