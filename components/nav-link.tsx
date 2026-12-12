"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const active = usePathname().startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="py-2 font-medium text-dim no-underline hover:text-ink aria-[current=page]:text-calm"
    >
      {children}
    </Link>
  );
}
