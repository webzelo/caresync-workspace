import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/20">
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
