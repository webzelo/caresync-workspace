import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CareSync — Specialist care, simplified",
  description: "CareSync foundation for verified specialist discovery and appointment booking.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
