export type Channel = 'web' | 'whatsapp' | 'instagram';

export type KbCategory = 'product' | 'shipping' | 'policy' | 'faq';

export type ThreadStatus =
  | 'AI_ACTIVE'
  | 'NEEDS_HUMAN'
  | 'HUMAN_ACTIVE'
  | 'RESOLVED';

export type SenderType = 'CUSTOMER' | 'AI' | 'HUMAN' | 'SYSTEM';

export type DeliveryStatus = 'SENT' | 'DELIVERED' | 'FAILED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'OWNER';
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  widgetKey: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  tenant: Tenant;
}

export interface KbEntry {
  id: string;
  title: string;
  category: KbCategory;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Thread {
  id: string;
  channel: Channel;
  customerExternalId: string;
  customerName: string;
  status: ThreadStatus;
  escalationReason: string | null;
  lastMessagePreview: string | null;
  lastMessageAt: string;
}

export interface Message {
  id: string;
  senderType: SenderType;
  body: string;
  aiConfidence: number | null;
  deliveryStatus: DeliveryStatus;
  createdAt: string;
}

export interface Telemetry {
  openCount: number;
  aiHandlingCount: number;
  needsHumanCount: number;
  humanActiveCount: number;
  resolvedCount: number;
}

export interface ChannelConfig {
  channel: Channel;
  isEnabled: boolean;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
  };
}
