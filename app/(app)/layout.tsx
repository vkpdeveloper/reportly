import Link from "next/link";
import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { requireUser } from "@/lib/auth";
import { logout } from "./actions";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();

  return (
    <>
      <header className="mx-auto max-w-[calc(var(--page-width)+44px)] px-[22px]">
        <div className="flex min-h-[84px] flex-wrap items-center gap-x-6 border-b border-line py-3 sm:flex-nowrap">
          <Link href="/docs" className="flex no-underline sm:mr-4">
            <Logo />
          </Link>
          <nav className="order-last flex w-full gap-6 pt-1 sm:order-none sm:w-auto sm:py-0">
            <NavLink href="/docs">Documents</NavLink>
            <NavLink href="/tokens">Tokens</NavLink>
          </nav>
          <div className="ml-auto flex min-w-0 items-center gap-3">
            <span className="hidden truncate text-sm text-dim sm:block">{user.email}</span>
            <form action={logout}>
              <button type="submit" className="cursor-pointer py-2 text-[.94rem] font-medium text-dim hover:text-ink">
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[clamp(804px,76vw,1032px)] px-[22px] pt-10 pb-24 sm:pt-16">{children}</main>
    </>
  );
}
