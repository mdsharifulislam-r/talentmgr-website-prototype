import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Logo } from "@/components/layout/logo";
import { PromoBanner } from "@/components/layout/promo-banner";

/** Static shell shown while the navbar (which reads the URL) streams in. */
function NavbarFallback() {
  return (
    <header className="sticky top-0 z-50">
      <div className="mx-auto flex h-16 max-w-7xl items-center px-4 md:px-8">
        <Logo />
      </div>
    </header>
  );
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PromoBanner />
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main className="mx-auto max-w-7xl px-4 md:px-8">{children}</main>
      <Footer />
    </>
  );
}
