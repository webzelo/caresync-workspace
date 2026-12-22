"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BanIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function PaymentCancelPage() {
  const params = useSearchParams();
  const transactionId = params.get("transactionId");
  const appointmentId = params.get("appointmentId");

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Card className="shadow-card">
        <CardHeader>
          <div className="mb-2 inline-flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <BanIcon className="size-6" />
          </div>
          <CardTitle>Payment cancelled</CardTitle>
          <CardDescription>
            You cancelled the SSLCommerz checkout. The appointment remains unpaid until a verified payment is completed.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="rounded-lg border p-4">
            <p><span className="text-muted-foreground">Transaction ID:</span> {transactionId ?? "Unknown"}</p>
            <p><span className="text-muted-foreground">Appointment ID:</span> {appointmentId ?? "Unknown"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {appointmentId ? <Button asChild><Link href={`/user/appointments/${appointmentId}`}>Return to appointment</Link></Button> : <Button asChild><Link href="/user/appointments">Go to appointments</Link></Button>}
            <Button asChild variant="outline"><Link href="/user/payments">Payment history</Link></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
