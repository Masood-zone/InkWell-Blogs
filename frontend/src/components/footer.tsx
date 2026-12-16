"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { Icon } from "./button";

export function Footer() {
  const { data: session } = useSession();
  const [year, setYear] = useState("");

  // Avoid new Date() during prerender (Next 16 Cache Components)
  useEffect(() => {
    setYear(String(new Date().getFullYear()));
  }, []);

  return (
    <footer className="border-t border-border bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-primary text-on-primary">
              <Icon name="analytics" className="text-[16px]" />
            </span>
            <span className="font-serif text-base font-semibold text-foreground">
              Signal &amp; Ledger
            </span>
          </div>
          <p className="font-sans text-sm text-muted">
            Independent tech and business writing for founders, engineers, and
            capital allocators.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-sans text-xs font-semibold uppercase tracking-wide text-foreground">
            Navigate
          </span>
          <FooterLink href="/">Dispatches</FooterLink>
          <FooterLink href="/write">Write a Post</FooterLink>
          <FooterLink href="/my-blogs">My Posts</FooterLink>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-sans text-xs font-semibold uppercase tracking-wide text-foreground">
            Account
          </span>
          {session ? (
            <FooterLink href="/profile">Author Profile</FooterLink>
          ) : (
            <>
              <FooterLink href="/sign-in">Sign In</FooterLink>
              <FooterLink href="/sign-up">Create an Account</FooterLink>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-sans text-xs font-semibold uppercase tracking-wide text-foreground">
            About
          </span>
          <p className="font-sans text-sm text-muted">
            Built with Next.js, Express &amp; TiDB.
          </p>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 flex items-center justify-between gap-4">
          <p className="font-sans text-sm text-muted">
            © {year} Signal &amp; Ledger. All rights reserved.
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted">
            Edition · Global
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="font-sans text-sm text-muted hover:text-primary transition-colors duration-150 w-fit"
    >
      {children}
    </Link>
  );
}