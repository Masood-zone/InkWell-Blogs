"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Suspense } from "react";
import { signIn } from "@/lib/auth-client";
import { signInSchema } from "@/schemas/auth";
import { IconField, inputClass, iconInputClass } from "@/components/form-field";
import { LoadingState } from "@/components/states";
import { btn, Icon } from "@/components/button";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setSubmitting(true);
    try {
      const { error: authError } = await signIn.email({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (authError) {
        setError(authError.message ?? "Sign in failed");
        return;
      }

      router.push(next);
      router.refresh();
    } catch {
      setError("Could not reach the server. Is the backend running?");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md rounded-lg bg-surface-lowest border border-border p-8 shadow-ambient flex flex-col gap-6"
      >
        <div className="flex flex-col gap-1.5 text-center">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-primary">
            Contributor &amp; reader access
          </span>
          <h1 className="font-serif text-[30px] font-semibold leading-9 text-foreground">
            Sign in to your account
          </h1>
          <p className="font-sans text-[15px] text-muted text-balance">
            Continue reading dispatches or manage your published posts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <IconField label="Email" icon="mail">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              inputMode="email"
              autoComplete="email"
              required
              className={iconInputClass}
            />
          </IconField>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="sign-in-password"
                className="font-sans text-xs font-semibold text-foreground"
              >
                Password
              </label>
            </div>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[18px] text-muted absolute left-3.5 pointer-events-none"
              >
                lock
              </span>
              <input
                id="sign-in-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className={`${inputClass} pl-10 pr-10`}
              />
              <button
                type="button"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 text-muted hover:text-foreground transition-colors"
              >
                <Icon
                  name={showPassword ? "visibility_off" : "visibility"}
                  className="text-[18px]"
                />
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="font-sans text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`${btn.primary} w-full mt-2`}
          >
            {submitting ? "Signing in…" : "Sign In"}
            <Icon name="arrow_forward" />
          </button>
        </form>

        <p className="text-center font-sans text-sm text-muted">
          New to Signal &amp; Ledger?{" "}
          <Link
            href="/sign-up"
            className="font-semibold text-primary hover:underline"
          >
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <SignInForm />
    </Suspense>
  );
}