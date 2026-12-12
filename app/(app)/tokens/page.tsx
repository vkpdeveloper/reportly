import type { Metadata } from "next";
import { ConfirmButton } from "@/components/confirm-button";
import { CreateToken } from "@/components/create-token";
import { RelativeTime } from "@/components/relative-time";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { createToken, revokeToken } from "../actions";

export const metadata: Metadata = { title: "Tokens · Reportly" };

type TokenRow = { id: string; name: string; last4: string; created_at: number; last_used_at: number | null };

export default async function TokensPage() {
  const user = await requireUser();
  const { results: tokens } = await db()
    .prepare("SELECT id, name, last4, created_at, last_used_at FROM api_tokens WHERE user_id = ? ORDER BY created_at DESC")
    .bind(user.id)
    .all<TokenRow>();

  return (
    <>
      <h1 className="text-4xl sm:text-[2.75rem]">Tokens</h1>
      <CreateToken action={createToken} />

      {tokens.length > 0 && (
        <ul className="mt-8 divide-y divide-line">
          {tokens.map((token) => (
            <li key={token.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-6">
              <div className="min-w-0 flex-[1_1_15rem]">
                <div className="flex flex-wrap items-baseline gap-x-4">
                  <h2 className="text-xl tracking-tight sm:text-2xl">{token.name}</h2>
                  <code className="text-sm text-read">rpt_••••{token.last4}</code>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-3 text-sm text-dim">
                  <span>
                    Created <RelativeTime ms={token.created_at} />
                  </span>
                  <span>
                    {token.last_used_at === null ? (
                      "Never used"
                    ) : (
                      <>
                        Last used <RelativeTime ms={token.last_used_at} />
                      </>
                    )}
                  </span>
                </div>
              </div>
              <ConfirmButton action={revokeToken} id={token.id} label="Revoke" confirmLabel="Yes, revoke" />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
