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
import { applyOps, createBodySchema, createDocument, opsBodySchema } from "@/lib/document-ops";
import { getDocument, listDocuments } from "@/lib/documents";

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
    const server = new McpServer({ name: "reportly", version: "0.1.0" });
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
          "Create a live report. Share its URL immediately, then use update_report as sections become ready.",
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
          "Apply ordered edits atomically. Use a stable key and either mdx (Markdown) or html per section or block. Finish with a meta op setting status to done.",
        inputSchema: opsBodySchema.extend({ id }),
      },
      ({ id, ops }) =>
        result(async () => {
          const { version, keys } = await applyOps(id, userId, ops);
          return { id, url: documentUrl(req, id), version, keys };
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
