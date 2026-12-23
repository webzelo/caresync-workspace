export type NavItem = {
  label: string;
  href: string;
};

export const publicNavItems: NavItem[] = [
  { label: "Home", href: "/#top" },
  { label: "Find Specialists", href: "/specialists" },
  { label: "Clinics & Departments", href: "/#departments" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "AI Health Assistant", href: "/ai-health-assistant" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const dashboardNavItems: NavItem[] = [
  { label: "Overview", href: "/dashboard" },
  { label: "My Appointments", href: "/appointments" },
  { label: "Schedule Queue", href: "/operator/queue" },
  { label: "Verification", href: "/admin/verification" },
  { label: "Transactions", href: "/admin/transactions" },
  { label: "Profile Settings", href: "/profile" },
];

