export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  isSpecialty: boolean;
  rating: number;
  localOrigin?: string;
  available: boolean;
  image?: string;
}

export interface Reservation {
  id: string;
  tableId: string;
  tableName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  guests: number;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  status: 'pendiente' | 'confirmada' | 'cancelada' | 'completada';
  specialRequests?: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
}

export interface CafeTable {
  id: string;
  name: string;
  capacity: number;
  type: 'interior' | 'terraza' | 'ventana';
  x: number; // percentage coordinate X for map (0 to 100)
  y: number; // percentage coordinate Y for map (0 to 100)
}
