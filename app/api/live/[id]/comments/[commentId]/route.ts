// A reader deletes their own comment with the key they got when posting it.
// Same opaque-origin rules as the comments route: CORS, no cookies.
import { handle, json, parse, readJsonObject } from "@/lib/api-response";
import { deleteKeySchema, deleteOwnComment } from "@/lib/comments";

export const dynamic = "force-dynamic";

export async function DELETE(req: Request, ctx: RouteContext<"/api/live/[id]/comments/[commentId]">) {
  const res = await handle(async () => {
    const { id, commentId } = await ctx.params;
    const { key } = parse(deleteKeySchema, await readJsonObject(req));
    await deleteOwnComment(id, commentId, key);
    return json({ deleted: true });
  });
  res.headers.set("Access-Control-Allow-Origin", "*");
  return res;
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Cache-Control": "no-store",
    },
  });
}
