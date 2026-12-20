export type Role = "ADMIN" | "OPERATOR" | "USER";

export type PaginationMeta = {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
};

export type NamedRef = { _id?: string; name?: string } | string | null;

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  profileCompleted: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type AdminDoctor = {
  _id: string;
  name: string;
  email: string;
  licenseNumber: string;
  licenseDocumentUrl: string;
  profileImageUrl?: string;
  location?: string;
  consultationFee?: number;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  isVerifiedBadge: boolean;
  isActive: boolean;
  verificationNote?: string;
  departmentId?: NamedRef;
  clinicId?: NamedRef;
};

export type AdminAppointment = {
  _id: string;
  appointmentRef: string;
  patientName: string;
  patientEmail: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: "ONLINE" | "IN_PERSON";
  status: "PENDING_PAYMENT" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  paymentStatus: "UNPAID" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";
  consultationFee: number;
  departmentId?: NamedRef;
};

export type AdminPayment = {
  _id: string;
  transactionId: string;
  valId?: string;
  amount: number;
  currency: string;
  status: "INITIATED" | "VALIDATION_PENDING" | "PAID" | "FAILED" | "CANCELLED";
  gateway: string;
  createdAt?: string;
  paidAt?: string;
  appointmentId?: { _id?: string; appointmentRef?: string; patientName?: string } | string;
  patientId: string;
};

export type AdminDepartment = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  isActive: boolean;
};

export type AdminClinic = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  address?: { city?: string; country?: string; line1?: string };
  phone?: string;
  email?: string;
  websiteUrl?: string;
  isActive: boolean;
};

export type AdminOverview = {
  users: {
    total: number;
    active: number;
    admins: number;
    operators: number;
    patients: number;
  };
  doctors: {
    total: number;
    verified: number;
    active: number;
    pending: number;
  };
  appointments: {
    total: number;
    active: number;
    completed: number;
    cancelled: number;
  };
  revenue: {
    totalRevenue: number;
    paidCount: number;
    currency: string;
  };
  revenueByMonth: Array<{ year: number; month: number; revenue: number; payments: number }>;
  topSpecialties: Array<{ name: string; doctors: number }>;
};
