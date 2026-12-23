import Link from "next/link";
import { HeartPulseIcon, MailIcon, PhoneIcon } from "lucide-react";
import { XIcon } from "@/components/icons/x-icon";
import { publicNavItems } from "@/lib/navigation";

const socialLinks = [
  { label: "CareSync on X", href: "https://x.com", icon: XIcon },
  { label: "CareSync on LinkedIn", href: "https://www.linkedin.com", icon: HeartPulseIcon },
];

const copyrightYear = 2026;

export function Footer() {
  return (
    <footer className="border-t border-border/70 bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft">
                <HeartPulseIcon className="size-5" aria-hidden="true" />
              </span>
              <span className="font-heading text-lg font-semibold tracking-tight">CareSync</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              CareSync connects patients with verified specialists for guided booking, secure payments,
              and coordinated follow-up care.
            </p>
            <p className="mt-4 rounded-lg bg-accent/40 px-3 py-2 text-xs leading-5 text-accent-foreground">
              Health disclaimer: CareSync does not provide emergency care. In an emergency, call your local
              emergency number immediately.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">Quick links</h2>
            <ul className="mt-4 space-y-2.5">
              {publicNavItems.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}

            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">Support</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <PhoneIcon className="size-4 text-primary" aria-hidden="true" />
                <span>24/7 hotline: +1 (800) 555-0142</span>
              </li>
              <li className="flex items-center gap-2">
                <MailIcon className="size-4 text-primary" aria-hidden="true" />
                <span>support@caresync.health</span>
              </li>
            </ul>
            <div className="mt-5 flex items-center gap-2">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {copyrightYear} CareSync. All rights reserved.</p>
          <p>Informational platform — not a substitute for professional medical advice.</p>
        </div>
      </div>
    </footer>
  );
}
