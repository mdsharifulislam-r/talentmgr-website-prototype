"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Crown, Headphones, Mic2 } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import type { RegisterPayload } from "@/services";

const types: { value: RegisterPayload["accountType"]; label: string; desc: string; icon: typeof Mic2 }[] = [
  { value: "listener", label: "Listener", desc: "Discover & stream", icon: Headphones },
  { value: "emerging_artist", label: "Emerging artist", desc: "Upload mixtapes", icon: Mic2 },
  { value: "major_artist", label: "Major artist", desc: "Release & collaborate", icon: Crown },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState<RegisterPayload>({ name: "", email: "", password: "", accountType: "listener", artistName: "" });
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isArtist = form.accountType !== "listener";
  const set = <K extends keyof RegisterPayload>(k: K, v: RegisterPayload[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    setError("");
    setLoading(true);
    try {
      await register(form);
      toast(isArtist ? "Account created  complete your artist profile" : "Welcome aboard 🎧");
      router.push(isArtist ? "/studio/profile" : "/emerging");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1 className="font-display text-4xl">
        <span className="font-black">Join</span> <span className="font-extralight italic">for free</span>
      </h1>
      <p className="mt-2 text-sm text-mist">
        Already have an account? <Link href="/login" className="text-coral-300 hover:underline">Log in</Link>
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        <div>
          <span className="label">I am a…</span>
          <div className="grid grid-cols-3 gap-2">
            {types.map((t) => (
              <button
                type="button"
                key={t.value}
                onClick={() => set("accountType", t.value)}
                className={cn("rounded-2xl border p-3 text-left transition", form.accountType === t.value ? "border-coral-400 bg-coral-500/10" : "border-white/10 hover:border-white/25")}
              >
                <t.icon className={cn("size-5", form.accountType === t.value ? "text-coral-300" : "text-mist")} />
                <span className="mt-2 block text-xs font-semibold">{t.label}</span>
                <span className="block text-[10px] text-mist">{t.desc}</span>
              </button>
            ))}
          </div>
        </div>
        <Field label="Full name"><input required value={form.name} onChange={(e) => set("name", e.target.value)} className="field" autoComplete="name" /></Field>
        {isArtist && (
          <Field label="Artist name" hint="You can submit verification details from your studio after signing up.">
            <input required value={form.artistName} onChange={(e) => set("artistName", e.target.value)} className="field" />
          </Field>
        )}
        <Field label="Email"><input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className="field" autoComplete="email" /></Field>
        <Field label="Password" hint="At least 8 characters."><input required type="password" value={form.password} onChange={(e) => set("password", e.target.value)} className="field" autoComplete="new-password" /></Field>
        <label className="flex gap-3 text-xs text-mist">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-coral-500" />
          <span>
            I agree to the Terms and Privacy Policy{isArtist && ", and confirm I will only upload music I own or have permission to distribute"}.
          </span>
        </label>
        {error && <p className="text-sm text-coral-400">{error}</p>}
        <Button type="submit" className="w-full" size="lg" loading={loading} disabled={!agree}>Create account</Button>
      </form>
    </>
  );
}
