import { getToken } from './storage'
import { Driver, Shipment } from './types'

const BASE_URL =
  (process.env.EXPO_PUBLIC_API_URL || 'https://backend-production-b9a3.up.railway.app') + '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = await getToken()
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || `Error ${res.status}`)
  return json.data as T
}

export const api = {
  driverLogin: (email: string, password: string) =>
    request<{ token: string; driver: Driver }>('/auth/driver-login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getProfile: () => request<Driver>('/driver/profile'),

  updateProfile: (body: Partial<{ pushToken: string; status: string }>) =>
    request<Driver>('/driver/profile', { method: 'PATCH', body: JSON.stringify(body) }),

  getShipments: () => request<Shipment[]>('/driver/shipments'),

  getShipment: (id: string) => request<Shipment & { events?: unknown[] }>(`/driver/shipments/${id}`),

  updateStatus: (id: string, status: string, note?: string) =>
    request<Shipment>(`/driver/shipments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    }),

  updateLocation: (lat: number, lng: number) =>
    request<void>('/driver/location', {
      method: 'PATCH',
      body: JSON.stringify({ lat, lng }),
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<void>('/driver/password', {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
}
