import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import {
  addComment,
  commentBodySchema,
  deleteReportComment,
  listComments,
  requireCommentAccess,
} from "@/lib/comments";
import { deleteDocumentWithMedia, mediaUrl, uploadMedia } from "@/lib/media";
import { requireApiUser, requireTokenUser } from "@/lib/api-auth";
import { ApiError, documentUrl, errorJson, handle } from "@/lib/api-response";
import { applyOps, createBodySchema, createDocument, opSchema, opsBodySchema } from "@/lib/document-ops";
import { getDocument, listDocuments } from "@/lib/documents";
import { interactiveMdx } from "@/skills/reportly/scripts/blocks.mjs";

const INSTRUCTIONS = [
  "Reportly publishes live reports. Create the report first, share its URL, then push each section as it is ready.",
  "Make reports people can use, not only read. When the reader could try a design, choose between options, tune a value, step through a process or filter data, build that with add_interactive instead of describing it or showing a picture of it.",
  "Most design, plan, comparison and research reports need at least one interactive page, next to the finding it supports. Leave it out when the reader would only read it: plain facts belong in Markdown, simple data in <Chart>.",
  "Readers answer in comments, and interactive pages can write their choice there, so call list_comments before you finish.",
].join("\n");

const INTERACTIVE_GUIDE = [
  "Add a working HTML page to a report section: a clickable prototype, design options with live controls, a calculator, a simulation, a step-through or a data explorer. Prefer it whenever the reader could do something with the content. The section must exist. Reusing a key replaces that page.",
  "html is a complete page with inline <style> and <script>. It runs in its own sandboxed frame. Scripts and fonts from a CDN work, pinned to a version. Upload images with upload_media and use the returned URL.",
  "Layout: about 820 to 1250px wide on desktop and about 340px on phones, so use fluid widths. The frame fits the height of the content: vh units are rejected. The page sits directly on the dark report, so leave html and body without a background, outer card, side padding or title.",
  "Style: buttons, inputs, selects and ranges are already themed. Use the CSS variables --bg, --panel, --panel-2, --line, --line-2, --ink, --read, --dim, --faint, --calm (accent), --ok, --warn, --no (each of the last four also has -bg), --sans, --serif, --mono. A mockup of a product uses that product's own colors.",
  "Behavior: every control must work, start in a useful state and respond to keyboard and touch. Mark a selected button with aria-pressed. localStorage and cookies are unavailable, so keep state in variables.",
  "When the reader makes a choice, add a button that calls reportly.comment('Option B, radius 12px'). It puts the text in the comment box for them to send, and list_comments returns it.",
].join("\n");

async function result(run: () => Promise<unknown>) {
  try {
    return { content: [{ type: "text" as const, text: JSON.stringify(await run()) }] };
  } catch (error) {
    if (!(error instanceof ApiError)) console.error(error);
    const text = error instanceof ApiError ? error.message : "internal error";
    return { isError: true, content: [{ type: "text" as const, text }] };
  }
}

export function POST(req: Request) {
  return handle(async () => {
    const origin = req.headers.get("origin");
    if (origin && origin !== new URL(req.url).origin) return errorJson(403, "invalid origin");
    const keys = new URL(req.url).searchParams.getAll("key");
    const userId = req.headers.has("authorization")
      ? await requireApiUser(req)
      : await requireTokenUser(keys.length === 1 ? keys[0] : undefined);
    const server = new McpServer({ name: "reportly", version: "0.1.0" }, { instructions: INSTRUCTIONS });
    const id = z.string().min(1);
    server.registerTool(
      "list_reports",
      {
        description: "Find your reports by title or project.",
        inputSchema: z.strictObject({ q: z.string().optional(), project: z.string().optional() }),
      },
      (filters) =>
        result(async () => {
          const documents = await listDocuments(userId, filters);
          return documents.map((doc) => ({ ...doc, url: documentUrl(req, doc.id) }));
        }),
    );

    server.registerTool(
      "get_report",
      {
        description: "Read your report including section and block keys.",
        inputSchema: z.strictObject({ id }),
      },
      ({ id }) =>
        result(async () => {
          const doc = await getDocument(id);
          if (!doc || doc.userId !== userId) throw new ApiError(404, "document not found");
          const { title, type, project, status, version, sections } = doc;
          return { id, url: documentUrl(req, id), title, type, project, status, version, sections };
        }),
    );

    server.registerTool(
      "create_report",
      {
        description:
          "Create a live report. Share its URL immediately, then use update_report as sections become ready. Plan where the reader can try, choose or tune something, and build those parts with add_interactive.",
        inputSchema: createBodySchema,
      },
      (input) =>
        result(async () => {
          const { id, version } = await createDocument(userId, input);
          return { id, url: documentUrl(req, id), version };
        }),
    );

    server.registerTool(
      "update_report",
      {
        description:
          "Apply ordered edits atomically. Use a stable key and either mdx (Markdown) or html per section or block. For prototypes, playgrounds, calculators and other working pages use add_interactive. Finish with a meta op setting status to done.",
        inputSchema: opsBodySchema.extend({ id }),
      },
      ({ id, ops }) =>
        result(async () => {
          const { version, keys } = await applyOps(id, userId, ops);
          return { id, url: documentUrl(req, id), version, keys };
        }),
    );

    server.registerTool(
      "add_interactive",
      {
        description: INTERACTIVE_GUIDE,
        inputSchema: z.strictObject({
          id,
          section: z.string().describe("Key of an existing section"),
          key: z.string().describe("Block key, for example pricing-calculator"),
          title: z.string().trim().min(1).max(200).describe("Short caption shown above the page"),
          html: z.string().min(1),
          height: z.int().min(40).max(8000).optional().describe("Expected height in pixels, used until the page loads"),
          before: z.string().optional(),
          after: z.string().optional(),
        }),
      },
      ({ id, html, title, height, ...block }) =>
        result(async () => {
          const op = opSchema.safeParse({ op: "block", ...block, mdx: interactiveMdx(html, { title, height }) });
          if (!op.success) throw new ApiError(400, z.prettifyError(op.error));
          const { version } = await applyOps(id, userId, [op.data]);
          return { id, url: documentUrl(req, id), version, key: block.key };
        }),
    );

    server.registerTool(
      "upload_media",
      {
        description:
          "Upload an image, video, audio file or PDF to a report. Pass raw base64 without a data URL prefix. Embed the returned URL in a section or block.",
        inputSchema: z.strictObject({ id, name: z.string().min(1), base64: z.base64().min(1) }),
      },
      ({ id, name, base64 }) =>
        result(async () => {
          const file = await uploadMedia(Buffer.from(base64, "base64"), id, userId, name);
          return { ...file, url: mediaUrl(new URL(req.url).origin, file.id, file.name) };
        }),
    );

    server.registerTool(
      "list_comments",
      {
        description: "Read report comments oldest first, optionally since a Unix timestamp in milliseconds.",
        inputSchema: z.strictObject({ id, since: z.int().nonnegative().optional() }),
      },
      ({ id, since }) =>
        result(async () => {
          await requireCommentAccess(id, userId);
          return { comments: await listComments(id, since) };
        }),
    );

    server.registerTool(
      "add_comment",
      {
        description: "Post an agent comment on a section, optionally targeting an item or quoted passage.",
        inputSchema: commentBodySchema.extend({ id }),
      },
      ({ id, ...input }) =>
        result(async () => {
          await requireCommentAccess(id, userId);
          const { comment } = await addComment(id, input, true);
          return { comment };
        }),
    );

    server.registerTool(
      "delete_comment",
      {
        description: "Permanently remove a comment from your report.",
        annotations: { destructiveHint: true },
        inputSchema: z.strictObject({ id, commentId: z.string().min(1) }),
      },
      ({ id, commentId }) =>
        result(async () => {
          await deleteReportComment(id, userId, commentId);
          return { deleted: true };
        }),
    );

    server.registerTool(
      "delete_report",
      {
        description: "Permanently delete your report, its comments and all uploaded files.",
        annotations: { destructiveHint: true },
        inputSchema: z.strictObject({ id }),
      },
      ({ id }) =>
        result(async () => {
          if (!(await deleteDocumentWithMedia(id, userId))) throw new ApiError(404, "document not found");
          return { deleted: true };
        }),
    );

    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    await server.connect(transport);
    return transport.handleRequest(req);
  });
}
