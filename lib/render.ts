// Renders a document as a page using the shared Reportly theme. Pure (no Cloudflare imports) so it can be rendered to a file and checked.
import { sectionInnerHtml } from "./section-html";
import { templateCss } from "./template/css";
import { liveClientJs } from "./template/live";
import { framesJs } from "./template/frames";
import { reportRuntimeJs } from "./template/runtime";
import { commentsJs } from "./template/comments";
import { diagramsJs, navJs, widgetsJs } from "./template/scripts";
import type { Comment } from "./comments";
import type { FullDocument } from "./types";

const escapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => escapes[c]);
}

function renderSections(doc: FullDocument): string {
  // An empty document still gets a hero; the live client swaps it out once sections arrive.
  if (!doc.sections.length) return `<section>\n  <h1>${escapeHtml(doc.title)}</h1>\n</section>`;
  return doc.sections
    .map((s) => {
      const nav = s.nav ? ` data-nav="${escapeHtml(s.nav)}"` : "";
      // An empty section renders as <section></section>, which the page shows as pending.
      return `<section id="${escapeHtml(s.key)}" data-rev="${s.rev}"${nav}>${sectionInnerHtml(s).trim()}</section>`;
    })
    .join("\n\n");
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };

/** Plain text of the hero's lede, for link previews. */
function ledeText(doc: FullDocument) {
  const match = doc.sections[0]?.html.match(/<p\b[^>]*class="[^"]*\blede\b[^"]*"[^>]*>([\s\S]*?)<\/p>/);
  if (!match) return "";
  const text = match[1]
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name: string) => entities[name])
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 200 ? `${text.slice(0, 199).trimEnd()}…` : text;
}

function previewMeta(doc: FullDocument) {
  const state = doc.status === "done" ? "Done" : "Writing";
  const lede = ledeText(doc);
  const description = escapeHtml(`${doc.project} · ${state}${lede ? `. ${lede}` : ""}`);
  const title = escapeHtml(doc.title);
  return [
    `<meta name="description" content="${description}">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:site_name" content="Reportly">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta name="twitter:card" content="summary">`,
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
  ].join("\n");
}

const svg = (size: number, body: string) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const icons = {
  list: svg(16, '<path d="M7.5 5h9M7.5 10h9M7.5 15h9"/><circle cx="3.75" cy="5" r=".6" fill="currentColor"/><circle cx="3.75" cy="10" r=".6" fill="currentColor"/><circle cx="3.75" cy="15" r=".6" fill="currentColor"/>'),
  chevron: `<svg class="chev" width="10" height="10" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  download: svg(16, '<path d="M10 3v9.5M6 8.5l4 4 4-4M3.5 13.5v2a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-2"/>'),
  send: svg(18, '<path d="M10 16V4M5 9l5-5 5 5" stroke-width="1.8"/>'),
  close: svg(16, '<path d="m5 5 10 10M15 5 5 15"/>'),
};

export function renderDocumentPage(doc: FullDocument, opts: { liveUrl: string; comments: Comment[] }): string {
  const title = escapeHtml(doc.title);
  const live = liveClientJs({
    id: doc.id,
    version: doc.version,
    status: doc.status,
    project: doc.project,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    liveUrl: opts.liveUrl,
    comments: opts.comments,
  });
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${previewMeta(doc)}
<link rel="stylesheet" href="/theme.css">
<link rel="icon" href="/icon.svg">
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js"></script>
<style>${templateCss}</style>
<script>${reportRuntimeJs}</script>
<script>${framesJs}</script>
</head>
<body data-type="${doc.type}">
<header class="mast">
  <div class="bar">
    <a class="wordmark" href="/"><img src="/icon.svg" alt="" width="22" height="22">Reportly</a>
    <div class="status" data-status="${doc.status}">
      <span class="when"></span>
      <span class="state" role="status">${doc.status === "done" ? "Done" : "Writing"}</span>
    </div>
  </div>
</header>
<div class="shell">
<main id="top">
${renderSections(doc)}
</main>
</div>
<div class="dock">
  <nav class="side" id="outline" aria-label="Sections">
    <a class="brand" href="#top">${title}</a>
    <ol></ol>
  </nav>
  <div class="tools" role="toolbar" aria-label="Report">
    <button type="button" class="contents" aria-expanded="false" aria-controls="outline" aria-label="Contents" title="Contents">${icons.list}${icons.chevron}</button>
    <button type="button" class="pdf" aria-label="Download as PDF" title="Download as PDF">${icons.download}</button>
  </div>
  <div class="ask-band">
    <div class="ask">
      <div class="chat" role="dialog" aria-label="Comments" hidden>
        <div class="chat-head"><b>Comments</b><input maxlength="60" placeholder="Your name" aria-label="Your name"><button type="button" class="chat-x" aria-label="Close">${icons.close}</button></div>
        <div class="chat-list"></div>
        <p class="cmt-err" role="alert" hidden></p>
      </div>
      <div class="composer">
        <textarea rows="1" maxlength="2000" placeholder="Comment" aria-label="Comment on the report"></textarea>
        <button type="button" class="send" aria-label="Send" disabled>${icons.send}</button>
      </div>
    </div>
  </div>
</div>
<div class="pick" role="dialog" aria-label="Comment on the selected text" hidden>
  <div class="composer">
    <textarea rows="1" maxlength="2000" placeholder="Comment" aria-label="Comment"></textarea>
    <button type="button" class="send" aria-label="Send" disabled>${icons.send}</button>
  </div>
  <input maxlength="60" placeholder="Your name" aria-label="Your name">
  <p class="cmt-err" role="alert" hidden></p>
</div>

<script>${live}</script>
<script>${navJs}</script>
<script>${diagramsJs}</script>
<script>${widgetsJs}</script>
<script>${commentsJs}</script>
</body>
</html>
`;
}
