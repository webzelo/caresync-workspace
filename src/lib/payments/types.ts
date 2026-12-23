export type InitiatePaymentResponse = {
  alreadyPaid: boolean;
  appointmentId: string;
  payment?: { _id?: string; transactionId?: string; status?: string } | null;
  gatewayUrl: string | null;
};

export type PaymentStatusResponse = {
  payment: {
    _id: string;
    transactionId: string;
    status: string;
    amount: number;
    currency: string;
    appointmentId: string;
    paidAt?: string;
    failedAt?: string;
    cancelledAt?: string;
  };
  appointment: {
    _id: string;
    appointmentRef: string;
    status: string;
    paymentStatus: string;
    consultationFee: number;
    date: string;
    startTime: string;
  } | null;
};
