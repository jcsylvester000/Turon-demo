export type Tier = 'FREE' | 'STARTER' | 'GROWTH';
export type Role = 'USER' | 'ADMIN';
export type DocStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED';
export type NetworkStatus = 'PENDING' | 'OPERATOR_ASSIGNED' | 'CONFIRMED' | 'CANCELLED';
export type ServiceType = 'ACT_AIRCON' | 'GODRIVE';
export type AuditCategory = 'AUTH' | 'SUBSCRIPTION' | 'DOCUMENT' | 'NETWORK' | 'ADMIN';
export type NotificationType = 'UPGRADE' | 'DOCUMENT' | 'NETWORK' | 'INFO' | 'EXPIRY';

export interface TuronUser {
  id: string;
  email: string;
  name: string;
  businessName: string;
  businessType: string;
  industry: string;
  teamSize: string;
  source: string;
  role: Role;
  subscriptionTier: Tier;
  subscriptionExpiry: string | null;
  joinedDate: string;
}

export interface UserWithSubscription {
  id: string;
  email: string;
  name: string;
  businessName: string;
  industry: string;
  teamSize: string;
  createdAt: Date | string;
  lastActiveAt: Date | string;
  subscription: {
    tier: Tier;
    expiresAt: Date | string | null;
    paymentProofUrl: string | null;
  } | null;
}

export interface DocRequestRow {
  id: string;
  userId: string;
  user: { name: string; businessName: string };
  agency: string;
  requestType: string;
  status: DocStatus;
  fileUrl: string | null;
  fileName: string | null;
  providedAt: Date | string | null;
  createdAt: Date | string;
}

export interface NetworkRequestRow {
  id: string;
  userId: string;
  user: { name: string; businessName: string };
  service: ServiceType;
  serviceType: string;
  serviceDate: string;
  address: string;
  operators: string[];
  status: NetworkStatus;
  operatorResponseAt: Date | string | null;
  createdAt: Date | string;
}

export interface AuditRow {
  id: string;
  userId: string | null;
  userName: string;
  action: string;
  category: AuditCategory;
  detail: string;
  ip: string;
  createdAt: Date | string;
}

export interface NotificationRow {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date | string;
}

export interface AirconOperator {
  id: string;
  name: string;
  rating: number;
  jobs: number;
  distance: string;
  lat: number;
  lng: number;
  area: string;
}
