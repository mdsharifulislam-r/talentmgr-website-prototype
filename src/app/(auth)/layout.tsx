import Image from "next/image";
import { Logo } from "@/components/layout/logo";
import { IMG, unsplash } from "@/lib/images";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 md:px-14">
        <Logo />
        <div className="flex flex-1 items-center">
          <div className="mx-auto w-full max-w-md py-10">{children}</div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <Image src={unsplash(IMG.pinkSmoke, 1200, 1600)} alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-coral-500/20" />
        <div className="absolute inset-x-12 bottom-14">
          <p className="font-display text-5xl leading-tight">
            <span className="font-black">Find the sound</span> <span className="font-extralight italic">before everyone else.</span>
          </p>
          <p className="mt-4 max-w-md text-sm text-cream/70">Mixtapes from emerging artists, premium major releases and collaborations with transparent splits.</p>
        </div>
      </div>
    </div>
  );
}
