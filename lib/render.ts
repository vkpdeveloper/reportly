// Renders a document as a page using the shared Reportly theme. Pure (no Cloudflare imports) so it can be rendered to a file and checked.
import { sectionInnerHtml } from "./section-html";
import { templateCss } from "./template/css";
import { liveClientJs } from "./template/live";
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

export function renderDocumentPage(doc: FullDocument, opts: { liveUrl: string; comments: Comment[] }): string {
  const title = escapeHtml(doc.title);
  const live = liveClientJs({
    id: doc.id,
    version: doc.version,
    status: doc.status,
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
</head>
<body data-type="${doc.type}">
<header class="mast">
  <div class="bar">
    <a class="wordmark" href="/"><img src="/icon.svg" alt="" width="27" height="27">Reportly</a>
    <span class="project">${escapeHtml(doc.project)}</span>
    <div class="status" data-status="${doc.status}">
      <span class="when"></span>
      <span class="state" role="status">${doc.status === "done" ? "Done" : "Writing"}</span>
    </div>
    <button type="button" class="contents" aria-expanded="false" aria-controls="outline">Contents <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
    <nav class="side" id="outline" aria-label="Sections">
      <a class="brand" href="#top">${title}</a>
      <ol></ol>
    </nav>
    <button type="button" class="pdf" aria-label="Download as PDF"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" stroke-width="1.4" fill="none"><path d="M8 1v9M4 6l4 4 4-4M2 11v3h12v-3"/></svg> PDF</button>
  </div>
</header>
<div class="shell">
<main id="top">
${renderSections(doc)}
</main>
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
