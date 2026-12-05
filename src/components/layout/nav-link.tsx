"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

/** Link that marks itself as the current page; the only client piece of the sidebar. */
export function NavLink({ href, children, className }: NavLinkProps) {
  const pathname = usePathname();
  return (
    <Link href={href} className={className} aria-current={pathname === href ? "page" : undefined}>
      {children}
    </Link>
  );
}
