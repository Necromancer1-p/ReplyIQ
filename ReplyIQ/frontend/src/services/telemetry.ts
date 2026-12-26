import { apiRequest } from '@/services/api';
import type { Telemetry } from '@/types';

interface TelemetryResponse {
  telemetry: Telemetry;
}

export async function getTelemetry(): Promise<Telemetry> {
  const data = await apiRequest<TelemetryResponse>('/api/telemetry');
  return data.telemetry;
}
