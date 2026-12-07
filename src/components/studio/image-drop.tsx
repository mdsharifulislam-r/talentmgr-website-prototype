"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Image picker with drag & drop and a local preview. */
export function ImageDrop({ file, onChange, label = "Drop artwork or click to browse", hint = "JPG or PNG, at least 1400×1400", className, aspect = "aspect-square", initialUrl }: { file: File | null; onChange: (f: File | null) => void; label?: string; hint?: string; className?: string; aspect?: string; initialUrl?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const shown = preview ?? initialUrl ?? null;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        const f = e.dataTransfer.files?.[0];
        if (f && f.type.startsWith("image/")) onChange(f);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
      className={cn(
        "group relative grid cursor-pointer place-items-center overflow-hidden rounded-3xl border-2 border-dashed text-center transition",
        drag ? "border-coral-400 bg-coral-500/10" : "border-white/10 bg-ink-850/60 hover:border-white/25",
        aspect,
        className,
      )}
    >
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
      {shown ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- blob: preview URLs */}
          <img src={shown} alt="Preview" className="absolute inset-0 size-full object-cover" />
          {file && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange(null);
              }}
              className="absolute top-3 right-3 rounded-full bg-ink-950/70 p-1.5 text-cream backdrop-blur hover:bg-ink-950"
              aria-label="Remove image"
            >
              <X className="size-4" />
            </button>
          )}
        </>
      ) : (
        <div className="p-6">
          <ImagePlus className="mx-auto size-8 text-mist transition group-hover:text-coral-300" />
          <p className="mt-3 text-sm font-medium">{label}</p>
          <p className="mt-1 text-xs text-mist">{hint}</p>
        </div>
      )}
    </div>
  );
}
