"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { catalogService } from "@/services";
import { useToast } from "@/contexts/toast-context";

export function ReportButton({ targetType, targetId, label }: { targetType: "track" | "release" | "artist"; targetId: string; label: string }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState("copyright");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await catalogService.reportContent({ targetType, targetId, kind, reason });
      toast("Report submitted  our team will review it");
      setOpen(false);
      setReason("");
    } catch {
      toast("Couldn't submit report", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-full border border-white/15 text-mist transition hover:border-white/30 hover:text-cream" aria-label="Report">
        <Flag className="size-4" />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Report content">
        <form onSubmit={submit} className="space-y-4">
          <p className="text-sm text-mist">Reporting <span className="text-cream">{label}</span></p>
          <Field label="Reason">
            <select value={kind} onChange={(e) => setKind(e.target.value)} className="field">
              <option value="copyright">Copyright infringement</option>
              <option value="inappropriate">Inappropriate content</option>
              <option value="spam">Spam or impersonation</option>
            </select>
          </Field>
          <Field label="Details" hint="For copyright claims, include the original work and your relationship to it.">
            <textarea required rows={4} value={reason} onChange={(e) => setReason(e.target.value)} className="field resize-none" placeholder="Describe the issue…" />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>Submit report</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
