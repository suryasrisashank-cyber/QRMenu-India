"use client";

import { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import { loginSchema } from "@/lib/validation";
import { createClient } from "@/lib/supabase/client";
import { getSafeRedirectPath } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";
import type { z } from "zod";

type LoginValues = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeNext = getSafeRedirectPath(searchParams.get("next"), "/dashboard");
  const callbackError = searchParams.get("error") === "auth_callback_failed";
  const [serverError, setServerError] = useState(
    callbackError ? "Email verification or login link expired. Please try again." : ""
  );
  const [turnstileToken, setTurnstileToken] = useState("");
  const handleExpire = useCallback(() => setTurnstileToken(""), []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setServerError("");
    if (!isSupabaseConfigured()) {
      setServerError(
        "Supabase credentials are not configured yet. Copy .env.example to .env.local and add your free Supabase URL and anon key."
      );
      return;
    }

    // Server-side Turnstile verification (skips gracefully in local dev when secret unset)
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
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setServerError(error.message);
      return;
    }

    router.push(safeNext);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <GoogleAuthButton nextPath={safeNext} onError={setServerError} />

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
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-xs font-semibold">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-emerald-800 hover:underline dark:text-emerald-300"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            {...register("password")}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
            placeholder="••••••••"
          />
          {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
        </div>

        <TurnstileWidget onVerify={setTurnstileToken} onExpire={handleExpire} />

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign in
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Owner Login"
      subtitle="Sign in to manage your restaurant digital menu and QR codes."
      footer={
        <>
          New to QRMenu India?{" "}
          <Link href="/register" className="font-bold text-emerald-800 hover:underline dark:text-emerald-300">
            Create Free Menu
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="py-6 text-center text-xs text-[var(--muted-foreground)]">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
