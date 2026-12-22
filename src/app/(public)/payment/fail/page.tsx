"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function PaymentFailPage() {
  const params = useSearchParams();
  const transactionId = params.get("transactionId");
  const appointmentId = params.get("appointmentId");
  const reason = params.get("reason");

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Card className="shadow-card">
        <CardHeader>
          <div className="mb-2 inline-flex size-12 items-center justify-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
            <XCircleIcon className="size-6" />
          </div>
          <CardTitle>Payment failed</CardTitle>
          <CardDescription>
            The payment was not confirmed. No appointment is marked as paid unless server-side SSLCommerz validation succeeds.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="rounded-lg border p-4">
            <p><span className="text-muted-foreground">Transaction ID:</span> {transactionId ?? "Unknown"}</p>
            <p><span className="text-muted-foreground">Appointment ID:</span> {appointmentId ?? "Unknown"}</p>
            <p><span className="text-muted-foreground">Reason:</span> {reason ?? "Payment failed or was not validated."}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {appointmentId ? <Button asChild><Link href={`/user/appointments/${appointmentId}`}>Try again from appointment</Link></Button> : <Button asChild><Link href="/user/appointments">Go to appointments</Link></Button>}
            <Button asChild variant="outline"><Link href="/user/payments">Payment history</Link></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
