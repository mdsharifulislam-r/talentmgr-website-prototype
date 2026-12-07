"use client";

import { useState } from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { catalogService } from "@/services";

export default function CopyrightPage() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setLoading(true);
    await catalogService.reportContent({
      kind: "copyright",
      targetType: "track",
      targetId: String(fd.get("url")),
      reason: `${fd.get("work")}  ${fd.get("details")} (claimant: ${fd.get("name")}, ${fd.get("email")})`,
    });
    setLoading(false);
    setSent(true);
  }

  return (
    <div className="mx-auto max-w-3xl pt-12">
      <p className="flex items-center gap-2 text-xs font-medium tracking-[0.3em] text-coral-400 uppercase"><ShieldAlert className="size-4" /> Rights holders</p>
      <h1 className="mt-3 font-display text-5xl">
        <span className="font-black">Copyright</span> <span className="font-extralight italic">complaint</span>
      </h1>
      <p className="mt-4 text-sm text-mist">
        Every upload requires the artist to confirm they hold the rights or permissions for beats, samples, recordings and compositions. If you believe content on the platform infringes your rights, tell us below. Our team reviews each complaint and removes unauthorized content.
      </p>

      {sent ? (
        <div className="mt-10 rounded-3xl border border-mint-400/25 bg-mint-400/5 p-8 text-center">
          <CheckCircle2 className="mx-auto size-10 text-mint-400" />
          <p className="mt-4 font-display text-2xl font-bold">Complaint received</p>
          <p className="mt-1 text-sm text-mist">We&apos;ll email you once it&apos;s been reviewed.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-10 grid gap-5 rounded-3xl border border-white/8 bg-ink-850/60 p-6 md:grid-cols-2 md:p-8">
          <Field label="Your full name"><input name="name" required className="field" /></Field>
          <Field label="Email"><input name="email" type="email" required className="field" /></Field>
          <Field label="Link to the content on this platform" className="md:col-span-2"><input name="url" required placeholder="https://…/releases/…" className="field" /></Field>
          <Field label="Your original work" className="md:col-span-2" hint="Title, artist and where it's published."><input name="work" required className="field" /></Field>
          <Field label="Details" className="md:col-span-2"><textarea name="details" rows={5} required className="field resize-none" /></Field>
          <label className="flex gap-3 text-xs text-mist md:col-span-2">
            <input type="checkbox" required className="mt-0.5 accent-coral-500" />
            I have a good-faith belief that the use is not authorized by the rights owner, and the information in this notice is accurate.
          </label>
          <div className="md:col-span-2">
            <Button type="submit" loading={loading}>Submit complaint</Button>
          </div>
        </form>
      )}
    </div>
  );
}
