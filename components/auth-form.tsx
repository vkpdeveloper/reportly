"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthState } from "@/app/(auth)/actions";
import { Logo } from "@/components/logo";

type Props = {
  mode: "login" | "register";
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
};

export function AuthForm({ mode, action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const isLogin = mode === "login";

  return (
    <main className="mx-auto w-full max-w-[calc(var(--page-width)+44px)] px-[22px] pb-16">
      <Link href="/" className="flex min-h-[66px] items-center border-b border-line no-underline sm:min-h-[84px]">
        <Logo />
      </Link>
      <div className="mx-auto max-w-[clamp(380px,36vw,494px)] pt-14 sm:pt-[12vh]">
        <h1 className="mb-9 text-4xl sm:text-[2.6rem]">{isLogin ? "Log in" : "Create an account"}</h1>
        <form action={formAction} className="grid gap-5">
          <label className="grid gap-1.5">
            <span className="label">Email</span>
            <input
              className="field min-h-12"
              type="email"
              name="email"
              autoComplete="email"
              defaultValue={state.email}
              required
              autoFocus
            />
          </label>
          <label className="grid gap-1.5">
            <span className="label">Password</span>
            <input
              className="field min-h-12"
              type="password"
              name="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              minLength={isLogin ? undefined : 8}
              required
            />
          </label>
          {state.error && (
            <p role="alert" className="text-sm text-no">
              {state.error}
            </p>
          )}
          <button type="submit" className="btn btn-primary mt-2 min-h-12 w-full" disabled={pending}>
            {isLogin ? "Log in" : "Sign up"}
          </button>
        </form>
        <p className="mt-6 text-dim">
          {isLogin ? "No account? " : "Have an account? "}
          <Link href={isLogin ? "/register" : "/login"}>{isLogin ? "Sign up" : "Log in"}</Link>
        </p>
      </div>
    </main>
  );
}
