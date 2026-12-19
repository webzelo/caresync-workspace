import type { ReactNode } from "react";
import { Footer } from "./footer";
import { Navbar } from "./navbar";
import type { AccountUser } from "./account-menu";

type PublicLayoutProps = {
  children: ReactNode;
  user?: AccountUser;
};

export function PublicLayout({ children, user }: PublicLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />
      <main id="top" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
