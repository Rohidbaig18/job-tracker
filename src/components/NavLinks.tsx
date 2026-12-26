"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Applications" },
  { href: "/insights/", label: "Insights" },
];

export default function NavLinks() {
  const path = usePathname().replace(/\/?$/, "/");
  return (
    <nav className="flex gap-5">
      {LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
          className="py-1 underline-offset-8 hover:underline aria-[current=page]:font-semibold aria-[current=page]:underline aria-[current=page]:decoration-2"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
