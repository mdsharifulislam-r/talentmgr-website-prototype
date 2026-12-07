import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <p className="font-display text-[8rem] leading-none font-black text-gradient">404</p>
        <p className="mt-2 font-display text-3xl"><span className="font-bold">Lost</span> <span className="font-extralight italic">the beat</span></p>
        <p className="mt-2 text-sm text-mist">This page doesn&apos;t exist or was removed.</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-cream px-6 py-2.5 text-sm font-medium text-ink-950">Back home</Link>
      </div>
    </div>
  );
}
