import type { ReactNode } from "react";
import { Footer } from "./footer";
import { Navbar } from "./navbar";

type PublicLayoutProps = {
  children: ReactNode;
};

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="top" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
