export interface Service {
  id: number;
  name: string;
  price_cents: number;
  duration_min: number;
}

export interface Barber {
  id: number;
  name: string;
  role_label: string;
  bio: string;
  photo_url: string;
}

export interface BookingDate {
  date: string; // YYYY-MM-DD
  label: string; // HOJE | AMANHÃ | SEG..SÁB
  dayNum: string; // "02"
  monthAbbr: string; // "JUL"
  closed: boolean;
}

export interface AvailabilitySlot {
  time: string; // "09:00"
  available: boolean;
}

export interface AvailabilityResponse {
  closed: boolean;
  slots: AvailabilitySlot[];
}

export interface CreateBookingPayload {
  name: string;
  phone: string;
  serviceId?: number;
  customServiceText?: string;
  barberId?: number;
  date: string;
  time: string;
}

export interface CreateBookingResponse {
  confirmationCode: string;
  barberName: string;
  serviceName: string;
  date: string;
  time: string;
}

export interface ApiError {
  error: string;
}

export interface BarberSession {
  id: number;
  name: string;
  role_label?: string;
  roleLabel?: string;
}

export interface BarberBooking {
  id: number;
  confirmation_code: string;
  client_name: string;
  client_phone: string;
  date: string;
  time: string;
  status: string;
  service_name: string;
  price_cents: number | null;
}

export interface BusinessHour {
  weekday: number; // 0=domingo .. 6=sábado
  isClosed: boolean;
  openTime: string;
  closeTime: string;
}

// ---------- Área do dono ----------

export interface OwnerSession {
  name: string;
}

export interface AdminService {
  id: number;
  name: string;
  price_cents: number;
  duration_min: number;
  sort_order: number;
  active: number;
}

export interface AdminBarber {
  id: number;
  name: string;
  role_label: string;
  bio: string;
  photo_url: string;
  active: number;
}

export interface AdminBooking {
  id: number;
  confirmation_code: string;
  client_name: string;
  client_phone: string;
  date: string;
  time: string;
  status: string;
  service_name: string;
  price_cents: number | null;
  barber_name: string;
}
