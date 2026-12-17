export interface Service {
  id: number;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  priceCents: number;
  durationMinutes: number;
  active: boolean;
  sortOrder: number;
  _count?: { appointments: number };
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { appointments: number };
  appointments?: Appointment[];
}

export type AppointmentStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW";
export type PaymentStatus = "PENDING" | "PAID";

export interface Appointment {
  id: number;
  code: string;
  customerId: number;
  serviceId: number;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  customerNotes: string | null;
  adminNotes: string | null;
  confirmedAt: string | null;
  cancelledAt: string | null;
  completedAt: string | null;
  createdAt: string;
  customer: Customer;
  service: Service;
  events?: AppointmentEvent[];
}

export interface AppointmentEvent {
  id: number;
  type: string;
  message: string | null;
  createdAt: string;
}

export interface BusinessHour {
  id?: number;
  weekday: number;
  isOpen: boolean;
  opensAt: string;
  closesAt: string;
  breakStart: string | null;
  breakEnd: string | null;
}

export interface PublicThemeSettings {
  preset: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  fontStyle: string;
}

export interface PublicSettings {
  name: string;
  tagline: string;
  whatsappNumber: string;
  instagramUrl: string;
  phone: string;
  address: string;
  timezone: string;
  bookingInstructions: string;
  confirmationMode: string;
  logoUrl: string;
  theme?: PublicThemeSettings;
}

export interface AgendaSlot {
  time: string;
  startAt: string;
  endAt: string;
  status: "available" | "booked" | "blocked" | "past";
  availableServiceIds?: number[];
  reason?: string;
  appointment?: {
    id: number;
    code: string;
    status: AppointmentStatus;
    customerName: string;
    serviceName: string;
    paymentStatus: PaymentStatus;
  };
}

export interface Agenda {
  date: string;
  timezone: string;
  service: { id: number; name: string; durationMinutes: number; priceCents: number };
  closed: boolean;
  outsideWindow: boolean;
  slots: AgendaSlot[];
}

export interface BlogCategory {
  id: number;
  name: string;
  slug: string;
  _count?: { posts: number };
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImageUrl: string | null;
  status: "DRAFT" | "PUBLISHED";
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: string | null;
  categoryId: number | null;
  category: BlogCategory | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardData {
  date: string;
  stats: {
    today: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
    noShow: number;
    customers: number;
    revenueCents: number;
  };
  appointments: Appointment[];
  upcoming: Appointment[];
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
}
