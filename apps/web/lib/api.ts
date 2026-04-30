import { getToken, clearToken } from "./auth";
import type {
  AnalyticsResponse,
  BookingDetail,
  BookingsResponse,
  ExpertsResponse,
  FarmersResponse,
  Payout,
  PayoutsResponse,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}/api/v1/admin${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });

  if (res.status === 401 || res.status === 403) {
    clearToken();
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const data: { error?: string } = await res.json().catch(() => ({}));
    throw new Error(data.error ?? `API error ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) =>
    apiFetch<{ token: string }>("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  getBookings: (params: Record<string, string>) =>
    apiFetch<BookingsResponse>(`/bookings?${new URLSearchParams(params)}`),

  getBookingDetail: (id: string) =>
    apiFetch<{ booking: BookingDetail }>(`/bookings/${id}`),

  updateBookingStatus: (id: string, status: string) =>
    apiFetch<{ booking: BookingDetail }>(`/bookings/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  getAnalytics: () => apiFetch<AnalyticsResponse>("/analytics"),

  getExperts: (params: Record<string, string>) =>
    apiFetch<ExpertsResponse>(`/experts?${new URLSearchParams(params)}`),

  getFarmers: (params: Record<string, string>) =>
    apiFetch<FarmersResponse>(`/farmers?${new URLSearchParams(params)}`),

  getPayouts: (params: Record<string, string>) =>
    apiFetch<PayoutsResponse>(`/payouts?${new URLSearchParams(params)}`),

  markPayoutPaid: (id: string, note?: string) =>
    apiFetch<{ payout: Payout }>(`/payouts/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ note }),
    }),
};
