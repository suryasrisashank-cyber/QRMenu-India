"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import { registerSchema } from "@/lib/validation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/utils";
import type { z } from "zod";

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const handleExpire = useCallback(() => setTurnstileToken(""), []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleResendVerification = async () => {
    if (!registeredEmail || resendCooldown > 0 || !isSupabaseConfigured()) return;
    setResending(true);
    setServerError("");
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: registeredEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
    setResending(false);
    if (error) {
      setServerError(error.message);
      return;
    }
    setResendCooldown(60);
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterValues) => {
    setServerError("");
    setSuccessMessage("");

    if (!isSupabaseConfigured()) {
      setServerError(
        "Supabase credentials are not configured yet. Copy .env.example to .env.local and add your free Supabase URL and anon key."
      );
      return;
    }

    const verifyRes = await fetch("/api/auth/verify-turnstile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: turnstileToken }),
    });
    if (!verifyRes.ok) {
      const verifyData = (await verifyRes.json().catch(() => ({}))) as { error?: string };
      setServerError(verifyData.error || "Verification check failed. Please retry.");
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });

    if (error) {
      setServerError(error.message);
      return;
    }

    if (data.session) {
      window.location.href = "/dashboard";
      return;
    }

    setRegisteredEmail(values.email);
    setResendCooldown(60);
    setSuccessMessage(
      "Account created! Please check your email inbox to verify your address before signing in."
    );
  };

  return (
    <AuthShell
      title="Create Your Free Account"
      subtitle="Launch your restaurant digital menu and permanent QR code in minutes."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-emerald-800 hover:underline dark:text-emerald-300">
            Login
          </Link>
        </>
      }
    >
      {successMessage ? (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" />
          <p className="font-medium">{successMessage}</p>
          {serverError && <p className="text-xs font-medium text-red-700">{serverError}</p>}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={resending || resendCooldown > 0}
              onClick={handleResendVerification}
              className="rounded-lg border border-emerald-700 px-3 py-1.5 text-xs font-bold hover:bg-emerald-100 disabled:opacity-60"
            >
              {resending
                ? "Sending..."
                : resendCooldown > 0
                  ? `Resend email in ${resendCooldown}s`
                  : "Resend verification email"}
            </button>
            <Link href="/login" className="text-xs font-bold underline">
              Go to Login
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <GoogleAuthButton label="Sign up with Google" onError={setServerError} />

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[var(--border)]" />
            <span className="mx-3 shrink-0 text-[11px] font-medium text-[var(--muted-foreground)] uppercase">
              or with email
            </span>
            <div className="flex-grow border-t border-[var(--border)]" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                {serverError}
              </div>
            )}

            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-xs font-semibold">
                Your full name
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                {...register("fullName")}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
                placeholder="Ravi Kumar"
              />
              {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>}
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email")}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
                placeholder="owner@yourrestaurant.com"
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-semibold">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                {...register("password")}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
                placeholder="At least 8 characters"
              />
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-1.5 block text-xs font-semibold">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                {...register("confirmPassword")}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
                placeholder="Re-enter password"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
              )}
            </div>

            <TurnstileWidget onVerify={setTurnstileToken} onExpire={handleExpire} />

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Free Menu Account
            </button>
            <p className="text-center text-[11px] text-[var(--muted-foreground)]">
              By creating an account, you agree to our{" "}
              <Link href="/terms" className="underline hover:text-emerald-700">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline hover:text-emerald-700">
                Privacy Policy
              </Link>
              .
            </p>
          </form>
        </div>
      )}
    </AuthShell>
  );
}
