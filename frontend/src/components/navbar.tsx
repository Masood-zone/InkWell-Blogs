"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import { useAuthStore } from "@/stores/auth-store";
import { useEffect } from "react";
import { Avatar } from "./avatar";
import { Icon, btn } from "./button";

const NAV_LINKS = [
  { href: "/", label: "Dispatches" },
  { href: "/my-blogs", label: "My Posts" },
  { href: "/write", label: "Write" },
  { href: "/profile", label: "Profile" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const { user, setUser } = useAuthStore();

  useEffect(() => {
    setUser(session?.user ?? null);
  }, [session, setUser]);

  const displayName = session?.user?.name ?? user?.name;
  const displayImage = session?.user?.image ?? user?.image;

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary">
            <Icon name="analytics" className="text-[18px]" />
          </span>
          <span className="font-serif text-lg font-semibold text-foreground">
            Signal &amp; Ledger
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`font-sans text-sm font-semibold transition-colors duration-150 ${
                isActive(link.href)
                  ? "text-primary"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {isPending ? (
            <div className="h-9 w-32 rounded-full bg-surface-container animate-pulse" />
          ) : displayName ? (
            <>
              <Link
                href="/profile"
                aria-label="Your profile"
                className="rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <Avatar name={displayName} src={displayImage} size="md" />
              </Link>
              <button
                type="button"
                onClick={() => signOut()}
                aria-label="Sign out"
                className={btn.icon}
              >
                <Icon name="logout" className="text-[20px]" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="hidden sm:inline-flex font-sans text-sm font-semibold text-muted hover:text-foreground px-3 py-1.5 transition-colors duration-150"
              >
                Sign In
              </Link>
              <Link href="/write" className={btn.primarySm}>
                <Icon name="edit_square" />
                <span className="hidden sm:inline">Write Article</span>
                <span className="sm:hidden">Write</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}