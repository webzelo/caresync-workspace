export type AppointmentStatus = "PENDING_PAYMENT" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
export type AttendanceStatus = "NOT_MARKED" | "PRESENT" | "ABSENT";

export type OperatorAppointment = {
  _id: string;
  appointmentRef: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: "ONLINE" | "IN_PERSON";
  status: AppointmentStatus;
  paymentStatus: string;
  attendanceStatus: AttendanceStatus;
  consultationFee: number;
  symptoms?: string;
  medicalHistoryNote?: string;
  consultationNote?: string;
  cancelReason?: string;
  createdAt?: string;
};

export type Prescription = {
  _id: string;
  diagnosis?: string;
  medications: Array<{ name: string; dosage: string; duration: string; instruction?: string }>;
  advice?: string;
  followUpDate?: string;
  issuedAt: string;
};

export type AppointmentDetail = {
  appointment: OperatorAppointment;
  prescriptions: Prescription[];
  previousAppointments: OperatorAppointment[];
};

export type OperatorDashboard = {
  doctor: { id: string; name: string; verificationStatus: string };
  counts: {
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    cancelled: number;
    today: number;
  };
  revenue: { totalRevenue: number; paidCount: number; currency: string };
  feedback: { averageRating: number | null; totalReviews: number };
  upcoming: OperatorAppointment[];
};

export type OperatorAnalytics = {
  totals: {
    totalAppointments: number;
    completedAppointments: number;
    cancelledAppointments: number;
    totalRevenue: number;
    paidCount: number;
    currency: string;
  };
  appointmentStats: Array<{ status: AppointmentStatus; count: number }>;
  revenueByMonth: Array<{ year: number; month: number; revenue: number; payments: number }>;
};

export type OperatorReviews = {
  summary: { averageRating: number | null; total: number };
  reviews: Array<{
    _id: string;
    patientId: string;
    rating: number;
    comment?: string;
    isVisible: boolean;
    createdAt?: string;
  }>;
};
