// Comments on a section, optionally on a passage the reader selected in it
// (`quote`), or on one item in it (an element with data-item).
// Readers post them from the viewer; agents read and answer them through the API.
import { z } from "zod";
import { ApiError } from "./api-response";
import { db } from "./db";
import { newCommentKey, newId, sha256Hex } from "./ids";

const MAX_COMMENTS_PER_DOC = 500;

const key = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/, "must match ^[a-z0-9][a-z0-9-]{0,63}$");

export const commentBodySchema = z.strictObject({
  section: key,
  item: key.nullish(),
  quote: z.string().trim().min(1).max(500).nullish(),
  author: z.string().trim().max(60).optional(),
  body: z.string().trim().min(1).max(2000),
});

type CommentRow = {
  id: string;
  section: string;
  item: string | null;
  quote: string | null;
  author: string;
  body: string;
  from_agent: number;
  created_at: number;
};

export type Comment = {
  id: string;
  section: string;
  item: string | null;
  quote: string | null;
  author: string;
  body: string;
  fromAgent: boolean;
  createdAt: number;
};

function toComment(row: CommentRow): Comment {
  return {
    id: row.id,
    section: row.section,
    item: row.item,
    quote: row.quote,
    author: row.author,
    body: row.body,
    fromAgent: row.from_agent === 1,
    createdAt: row.created_at,
  };
}

/** Oldest first. `since` (unix ms) returns only newer ones. */
export async function listComments(docId: string, since = 0) {
  const { results } = await db()
    .prepare("SELECT * FROM comments WHERE doc_id = ? AND created_at > ? ORDER BY created_at, id")
    .bind(docId, since)
    .all<CommentRow>();
  return results.map(toComment);
}

/**
 * The document must exist and have the section. Owner checks happen in the caller.
 * A reader's comment comes with a deleteKey, returned only here, that lets them delete it.
 */
export async function addComment(docId: string, input: z.output<typeof commentBodySchema>, fromAgent: boolean) {
  const [section, count] = await db().batch<{ n: number }>([
    db().prepare("SELECT 1 AS n FROM sections WHERE doc_id = ? AND key = ?").bind(docId, input.section),
    db().prepare("SELECT COUNT(*) AS n FROM comments WHERE doc_id = ?").bind(docId),
  ]);
  if (!section.results.length) throw new ApiError(404, "section not found");
  if ((count.results[0]?.n ?? 0) >= MAX_COMMENTS_PER_DOC) throw new ApiError(429, "this document has too many comments");

  const comment: Comment = {
    id: newId(),
    section: input.section,
    item: input.item ?? null,
    quote: input.quote ?? null,
    author: input.author || (fromAgent ? "Agent" : "Reader"),
    body: input.body,
    fromAgent,
    createdAt: Date.now(),
  };
  const deleteKey = fromAgent ? null : newCommentKey();
  await db()
    .prepare("INSERT INTO comments (id, doc_id, section, item, quote, author, body, from_agent, created_at, delete_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(comment.id, docId, comment.section, comment.item, comment.quote, comment.author, comment.body, fromAgent ? 1 : 0, comment.createdAt, deleteKey && (await sha256Hex(deleteKey)))
    .run();
  return { comment, deleteKey };
}

export const deleteKeySchema = z.strictObject({ key: z.string().min(1).max(100) });

/** Deletes a reader's comment when the key matches the one handed out when it was posted. */
export async function deleteOwnComment(docId: string, commentId: string, key: string) {
  const result = await db()
    .prepare("DELETE FROM comments WHERE id = ? AND doc_id = ? AND delete_hash = ?")
    .bind(commentId, docId, await sha256Hex(key))
    .run();
  if (result.meta.changes === 0) throw new ApiError(404, "comment not found");
}

export async function requireCommentAccess(id: string, userId: string) {
  const doc = await db().prepare("SELECT 1 FROM documents WHERE id = ? AND user_id = ?").bind(id, userId).first();
  if (!doc) throw new ApiError(404, "document not found");
}

export async function deleteReportComment(id: string, userId: string, commentId: string) {
  const result = await db()
    .prepare("DELETE FROM comments WHERE id = ? AND doc_id = (SELECT id FROM documents WHERE id = ? AND user_id = ?)")
    .bind(commentId, id, userId)
    .run();
  if (result.meta.changes === 0) throw new ApiError(404, "comment not found");
}
