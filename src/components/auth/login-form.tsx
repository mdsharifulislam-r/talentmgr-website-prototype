"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { DEMO_ACCOUNTS } from "@/services";
import { USE_MOCK } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import type { User } from "@/types";

function homeFor(u: User) {
  if (u.role === "admin" || u.role === "finance") return "/admin";
  if (u.role === "emerging_artist" || u.role === "major_artist") return "/studio";
  return "/";
}

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function doLogin(e: string, p: string) {
    setLoading(true);
    setError("");
    try {
      const u = await login(e, p);
      toast(`Welcome back, ${u.name.split(" ")[0]}`);
      router.push(params.get("next") || homeFor(u));
    } catch (err) {
      setError((err as Error).message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1 className="font-display text-4xl">
        <span className="font-black">Welcome</span> <span className="font-extralight italic">back</span>
      </h1>
      <p className="mt-2 text-sm text-mist">
        New here? <Link href="/register" className="text-coral-300 hover:underline">Create an account</Link>
      </p>

      <form
        className="mt-8 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          doLogin(email, password);
        }}
      >
        <Field label="Email">
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        </Field>
        <Field label="Password">
          <div className="relative">
            <input type={show ? "text" : "password"} required minLength={6} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field pr-11" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-3 -translate-y-1/2 text-mist" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <div className="flex justify-end">
          <button type="button" className="text-xs text-mist hover:text-cream" onClick={() => toast("Password reset link sent if the account exists", "info")}>
            Forgot password?
          </button>
        </div>
        {error && <p className="text-sm text-coral-400">{error}</p>}
        <Button type="submit" className="w-full" size="lg" loading={loading}>Log in</Button>
      </form>

      {USE_MOCK && (
        <div className="mt-10 rounded-3xl border border-dashed border-white/15 p-5">
          <p className="text-xs font-semibold tracking-widest text-mist uppercase">Demo accounts (mock mode)</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button key={a.email} disabled={loading} onClick={() => doLogin(a.email, "demo-password")} className="rounded-xl border border-white/10 px-3 py-2 text-left text-xs transition hover:border-coral-400/60 hover:bg-white/5">
                <span className="block font-medium">{a.label}</span>
                <span className="block truncate text-mist">{a.email}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
