import { listComments } from "@/lib/comments";
import { getDocument } from "@/lib/documents";
import { renderDocumentPage } from "@/lib/render";

export const dynamic = "force-dynamic";

// Document scripts run in an opaque origin, so they can never act as the
// logged-in dashboard user.
const SANDBOX = "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals";

const headers = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};

const notFound = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Document not found · Reportly</title><link rel="stylesheet" href="/theme.css">
<body style="background:var(--bg);color:var(--ink);font:16px var(--sans);margin:auto;padding:0 22px;max-width:var(--page-width)">
<header style="padding:24px 0;border-bottom:1px solid var(--line)">
<a href="/" style="display:inline-flex;align-items:center;gap:6px;color:inherit;font-size:21px;font-weight:700;text-decoration:none">
<img src="/icon.svg" alt="" width="27" height="27">Reportly</a></header>
<main style="max-width:var(--reading-width);margin:10vh auto">
<h1 style="font-size:clamp(36px,5vw,3.25rem);letter-spacing:-.045em;line-height:1.1">Document not found</h1>
<a href="/" style="color:var(--calm)">Return home</a></main></body>`;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doc = await getDocument(id);
  if (!doc) return new Response(notFound, { status: 404, headers });
  const liveUrl = `${new URL(request.url).origin}/api/live/${encodeURIComponent(id)}`;
  const comments = await listComments(id);
  return new Response(renderDocumentPage(doc, { liveUrl, comments }), {
    headers: { ...headers, "Content-Security-Policy": SANDBOX },
  });
}
