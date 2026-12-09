"use client";

/**
 * Site-wide motion layer. Mounted once in <Providers>; pages opt in with plain
 * data attributes, so server components need no client code:
 *
 *   data-reveal              fade/rise into view on scroll ("up" default, or "left" | "right" | "zoom")
 *   data-parallax="0.15"     drift against the scroll by this factor
 *   class="spotlight"        soft glow that follows the cursor (see globals.css)
 *
 * Everything is skipped when the visitor prefers reduced motion.
 */
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const FROM: Record<string, Keyframe> = {
  up: { opacity: 0, transform: "translateY(28px)", filter: "blur(6px)" },
  left: { opacity: 0, transform: "translateX(-32px)", filter: "blur(6px)" },
  right: { opacity: 0, transform: "translateX(32px)", filter: "blur(6px)" },
  zoom: { opacity: 0, transform: "scale(0.94)", filter: "blur(6px)" },
};
// "none" (not blur(0)/translate(0)) so a finished reveal leaves no containing
// block behind that would trap position:fixed descendants.
const TO: Keyframe = { opacity: 1, transform: "none", filter: "none" };
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export function MotionEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // --- Smooth scroll -------------------------------------------------------
    const lenis = reduce
      ? null
      : new Lenis({ autoRaf: true, lerp: 0.09, anchors: true, allowNestedScroll: true, stopInertiaOnNavigate: true });

    // --- Reveal on scroll ----------------------------------------------------
    // Elements start hidden via CSS; a fill-forwards animation shows them, so
    // the DOM React rendered is never mutated.
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        let batch = 0;
        for (const e of entries) {
          if (!e.isIntersecting || seen.has(e.target)) continue;
          seen.add(e.target);
          io.unobserve(e.target);
          const el = e.target as HTMLElement;
          const from = FROM[el.dataset.reveal || "up"] ?? FROM.up;
          const delay = Number(el.dataset.revealDelay ?? 0) + Math.min(batch++, 8) * 80;
          el.animate([from, TO], { duration: 900, delay, easing: EASE, fill: "forwards" });
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    // With reduced motion the CSS never hides [data-reveal], so nothing to do.
    const track = (scope: ParentNode) => {
      if (reduce) return;
      scope.querySelectorAll("[data-reveal]").forEach((el) => !seen.has(el) && io.observe(el));
    };
    track(document);
    // Streamed Suspense content and client navigations add new nodes later.
    const mo = new MutationObserver((muts) => {
      for (const m of muts) m.addedNodes.forEach((n) => n instanceof Element && track(n.parentElement ?? n));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // --- Scroll progress + parallax -----------------------------------------
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty("--scroll-progress", String(max > 0 ? window.scrollY / max : 0));
        if (reduce) return;
        const vh = window.innerHeight;
        document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -200 || r.top > vh + 200) return;
          const offset = (r.top + r.height / 2 - vh / 2) * Number(el.dataset.parallax || 0.1);
          el.style.translate = `0 ${(-offset).toFixed(1)}px`;
        });
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // --- Cursor spotlight ----------------------------------------------------
    const onPointer = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(".spotlight");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      lenis?.destroy();
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <div aria-hidden className="scroll-progress" />;
}
