import {
  apiRequest,
  clearAuthToken,
  setAuthToken,
} from '@/services/api';
import type { AuthResponse, Tenant, User } from '@/types';

export interface SignupPayload {
  businessName: string;
  ownerName: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface MeResponse {
  user: User;
  tenant: Tenant;
}

export async function signup(payload: SignupPayload): Promise<AuthResponse> {
  const data = await apiRequest<AuthResponse>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });
  setAuthToken(data.token);
  return data;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const data = await apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });
  setAuthToken(data.token);
  return data;
}

export async function getMe(): Promise<MeResponse> {
  return apiRequest<MeResponse>('/api/auth/me');
}

export function logout(): void {
  clearAuthToken();
}
