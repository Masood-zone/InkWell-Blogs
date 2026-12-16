"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { signUp } from "@/lib/auth-client";
import { signUpSchema } from "@/schemas/auth";
import { IconField, inputClass, iconInputClass } from "@/components/form-field";
import { btn, Icon } from "@/components/button";

export default function SignUpPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = signUpSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setSubmitting(true);
    try {
      const { error: authError } = await signUp.email({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (authError) {
        setError(authError.message ?? "Sign up failed");
        return;
      }

      router.push("/");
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
            Join the newsroom
          </span>
          <h1 className="font-serif text-[30px] font-semibold leading-9 text-foreground">
            Create your account
          </h1>
          <p className="font-sans text-[15px] text-muted text-balance">
            Publish dispatches, comment on stories, and grow your byline.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <IconField label="Full name" icon="person">
            <input
              value={form.name}
              onChange={update("name")}
              placeholder="Ada Lovelace"
              autoComplete="name"
              required
              className={iconInputClass}
            />
          </IconField>

          <IconField label="Email" icon="mail">
            <input
              type="email"
              value={form.email}
              onChange={update("email")}
              placeholder="you@example.com"
              inputMode="email"
              autoComplete="email"
              required
              className={iconInputClass}
            />
          </IconField>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="sign-up-password"
              className="font-sans text-xs font-semibold text-foreground"
            >
              Password
            </label>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[18px] text-muted absolute left-3.5 pointer-events-none"
              >
                lock
              </span>
              <input
                id="sign-up-password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={update("password")}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                required
                className={`${inputClass} pl-10 pr-10`}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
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

          <IconField label="Confirm password" icon="lock_reset">
            <input
              type="password"
              value={form.confirmPassword}
              onChange={update("confirmPassword")}
              placeholder="Repeat your password"
              autoComplete="new-password"
              required
              className={iconInputClass}
            />
          </IconField>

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
            {submitting ? "Creating account…" : "Create Account"}
            <Icon name="arrow_forward" />
          </button>
        </form>

        <p className="text-center font-sans text-sm text-muted">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}