// ============================================================
// Tipos espelhando exatamente as entidades e enums do backend
// (Agenda_WS API — ver /docs para a especificação completa).
// ============================================================

export type PlanType = "free" | "essential" | "professional" | "assistant";

export type AppointmentStatus = "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show";
export type AppointmentSource = "dashboard" | "public_booking" | "assistant";

export type FinanceStatus = "pending" | "paid" | "cancelled";
export type PaymentMethod = "cash" | "pix" | "debit" | "credit" | "other";

export type ScheduleExceptionType = "closed_day" | "closed_period" | "custom_hours";

export type Feature =
  | "CORE_AGENDA"
  | "BASIC_HISTORY"
  | "FULL_HISTORY"
  | "BASIC_BOOKING_PAGE"
  | "CUSTOM_BOOKING_PAGE"
  | "FINANCIAL"
  | "ASSISTANT";

export interface PlanDefinition {
  id: PlanType;
  name: string;
  priceInCents: number;
  features: Feature[];
  description: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Establishment {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  timezone: string;
  primaryColor: string;
  secondaryColor: string;
  plan: PlanType;
  planExpiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  establishmentId: string;
  name: string;
  description: string | null;
  price: string;
  durationMinutes: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  establishmentId: string;
  name: string;
  phone: string;
  email: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerHistory {
  customer: Customer;
  summary: {
    totalAppointments: number;
    lastAppointmentAt: string | null;
    totalSpent: number;
    servicesUsed: string[];
  };
  appointments: {
    id: string;
    serviceName?: string;
    startAt: string;
    endAt: string;
    status: AppointmentStatus;
    amount: string | null;
  }[];
}

export interface BusinessHour {
  id: string;
  establishmentId: string;
  weekday: number;
  isClosed: boolean;
  startTime: string | null;
  endTime: string | null;
  breakStart: string | null;
  breakEnd: string | null;
}

export interface ScheduleException {
  id: string;
  establishmentId: string;
  date: string;
  type: ScheduleExceptionType;
  startTime: string | null;
  endTime: string | null;
  reason: string | null;
}

export interface Appointment {
  id: string;
  establishmentId: string;
  customerId: string;
  serviceId: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  notes: string | null;
  source: AppointmentSource;
  createdAt: string;
  updatedAt: string;
  customer?: Customer;
  service?: Service;
}

export interface AvailableSlot {
  startTime: string;
  endTime: string;
  startAt: string;
  endAt: string;
}

export interface AvailabilityResult {
  slots: AvailableSlot[];
  closed: boolean;
  reason?: string;
}

export interface FinanceRecord {
  id: string;
  establishmentId: string;
  appointmentId: string | null;
  amount: string;
  status: FinanceStatus;
  paymentMethod: PaymentMethod | null;
  paidAt: string | null;
  createdAt: string;
  appointment?: Appointment;
}

export interface FinanceSummary {
  totalReceived: number;
  totalPending: number;
  totalCancelled: number;
  appointmentsCount: number;
  paidCount: number;
  averageTicket: number;
}

export interface DashboardOverview {
  today: {
    date: string;
    appointments: {
      id: string;
      customerName?: string;
      serviceName?: string;
      startAt: string;
      endAt: string;
      status: AppointmentStatus;
    }[];
  };
  upcomingAppointments: {
    id: string;
    customerName?: string;
    serviceName?: string;
    startAt: string;
    endAt: string;
    status: AppointmentStatus;
  }[];
  totalCustomers: number;
  topServices: { name: string; count: number }[];
  cancellationsThisMonth: number;
  noShowsThisMonth: number;
  financial?: FinanceSummary;
}

export type AssistantOptionKey =
  | "BOOKING"
  | "SERVICES"
  | "PRICES"
  | "BUSINESS_HOURS"
  | "ADDRESS"
  | "CONTACT"
  | "MY_APPOINTMENTS";

export interface AssistantConfig {
  id: string;
  establishmentId: string;
  welcomeMessage: string;
  closingMessage: string;
  confirmationMessage: string;
  cancellationMessage: string;
  reschedulingMessage: string;
  closedMessage: string;
  fallbackMessage: string;
  enabledOptions: AssistantOptionKey[];
}

export interface AssistantMessageResponse {
  sessionId: string;
  reply: string;
  options?: string[];
  state: string;
}

export interface PublicEstablishmentProfile {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  description?: string | null;
  logoUrl?: string | null;
  coverImageUrl?: string | null;
  primaryColor?: string;
  secondaryColor?: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: { page: number; limit: number; total: number; totalPages: number };
}

export interface ApiFailure {
  success: false;
  error: { code: string; message: string; details?: unknown };
}
