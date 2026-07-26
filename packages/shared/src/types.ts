export type PaymentStatus = "UNPAID" | "PAID_ONLINE" | "PAID_IN_STORE";
export type EventType = "RECURRING" | "SPECIAL";

export interface GameDTO {
  id: string;
  name: string;
  hue: number;
}

export interface RecurringEventDTO {
  id: string;
  gameId: string;
  gameName: string;
  gameHue: number;
  title: string;
  dayOfWeek: number;
  time: string;
}

export interface SpecialEventDTO {
  id: string;
  gameId: string;
  gameName: string;
  gameHue: number;
  title: string;
  date: string; // ISO date
  time: string;
  capacity: number | null;
  price: number | null;
  portalLink: string | null;
  filled: number;
}

export interface CalendarResponseDTO {
  games: GameDTO[];
  recurring: RecurringEventDTO[];
  special: SpecialEventDTO[];
}

export interface EventDetailDTO {
  id: string;
  gameName: string;
  gameHue: number;
  title: string;
  date: string;
  time: string;
  capacity: number | null;
  price: number | null;
  filled: number;
}

export interface AttendeeDTO {
  id: string;
  name: string;
}

export interface BookingDTO {
  eventTitle: string;
  date: string | null;
  time: string;
  primaryName: string;
  attendees: AttendeeDTO[];
  paymentStatus: PaymentStatus;
  price: number | null;
  cancelled: boolean;
}

export interface OrganiseEventRowDTO {
  id: string;
  type: EventType;
  title: string;
  dayOfWeek: number | null;
  date: string | null;
  time: string;
  capacity: number | null;
  price: number | null;
  portalLink: string | null;
}

export interface OrganiseGameDTO {
  gameName: string;
  events: OrganiseEventRowDTO[];
}

export interface SignupRowDTO {
  id: string;
  name: string;
  phone: string;
  partySize: number;
  paymentStatus: PaymentStatus;
  cancelled: boolean;
}

export interface AdminGameDTO {
  id: string;
  name: string;
  hue: number;
  contacts: string;
  organiserToken: string;
}
