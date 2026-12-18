import { requireApiUser } from "@/lib/api-auth";
import { handle, json, parse, readJsonObject } from "@/lib/api-response";
import { addComment, commentBodySchema, listComments, requireCommentAccess } from "@/lib/comments";

export const dynamic = "force-dynamic";

type Ctx = RouteContext<"/api/v1/docs/[id]/comments">;

async function requireOwnDoc(req: Request, ctx: Ctx) {
  const userId = await requireApiUser(req);
  const { id } = await ctx.params;
  await requireCommentAccess(id, userId);
  return id;
}

/** `GET /api/v1/docs/:id/comments?since=<unix ms>`, oldest first. */
export function GET(req: Request, ctx: Ctx) {
  return handle(async () => {
    const id = await requireOwnDoc(req, ctx);
    const since = Number.parseInt(new URL(req.url).searchParams.get("since") ?? "", 10) || 0;
    return json({ comments: await listComments(id, since) });
  });
}

/** The agent's own comment, marked fromAgent so readers can tell it apart. */
export function POST(req: Request, ctx: Ctx) {
  return handle(async () => {
    const id = await requireOwnDoc(req, ctx);
    const input = parse(commentBodySchema, await readJsonObject(req));
    const { comment } = await addComment(id, input, true);
    return json({ comment }, 201);
  });
}
