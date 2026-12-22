"use client";

import { useState } from "react";
import { DownloadIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadAppointmentInvoice } from "@/lib/api/invoices";

type DownloadInvoiceButtonProps = {
  appointmentId: string;
  size?: React.ComponentProps<typeof Button>["size"];
  variant?: React.ComponentProps<typeof Button>["variant"];
  className?: string;
};

export function DownloadInvoiceButton({
  appointmentId,
  size = "sm",
  variant = "outline",
  className,
}: DownloadInvoiceButtonProps) {
  const [busy, setBusy] = useState(false);

  async function onClick() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await downloadAppointmentInvoice(appointmentId);
      if (!result.success) toast.error(result.message);
      else toast.success("Consultation invoice downloaded.");
    } catch {
      toast.error("Could not download invoice. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={className}
      disabled={busy}
      onClick={() => void onClick()}
    >
      {busy ? <Loader2Icon className="size-4 animate-spin" aria-hidden="true" /> : <DownloadIcon className="size-4" aria-hidden="true" />}
      {busy ? "Preparing invoice..." : "Download invoice"}
    </Button>
  );
}
