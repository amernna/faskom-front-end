// lib/api.ts
import { getToken } from "@/utils/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type TimelinePoint = {
  date: string;
  totalRecords: number;
  totalShares: number;
};

export type Performance = {
  "1D": string;
  "1W": string;
  "1M": string;
  "3M": string;
  "6M": string;
  "1Y": string;
  "MAX": string;
};

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();

  // pastikan headers pakai object biasa
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>), 
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export async function getTimeline(range: string): Promise<TimelinePoint[]> {
  return apiFetch(`/api/investor-timeline?range=${range}`);
}

export async function getPerformance(): Promise<Performance> {
  return apiFetch(`/api/investor-performance`);
}
