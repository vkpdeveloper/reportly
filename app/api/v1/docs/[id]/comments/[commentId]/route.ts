import { requireApiUser } from "@/lib/api-auth";
import { handle, json } from "@/lib/api-response";
import { deleteReportComment } from "@/lib/comments";

export const dynamic = "force-dynamic";

export function DELETE(req: Request, ctx: RouteContext<"/api/v1/docs/[id]/comments/[commentId]">) {
  return handle(async () => {
    const userId = await requireApiUser(req);
    const { id, commentId } = await ctx.params;
    await deleteReportComment(id, userId, commentId);
    return json({ deleted: true });
  });
}
