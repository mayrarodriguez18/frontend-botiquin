import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { API_BASE } from "@/services/api";

export const API_HOST = API_BASE.replace('/api/v1', '');

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function fetchLogoUrl(): Promise<string> {
  try {
    const res = await fetch(`${API_BASE}/uploads/logo-url`);
    const data = await res.json();
    if (data?.url) {
      return `${API_HOST}${data.url}`;
    }
  } catch {}
  return `${API_HOST}/uploads/logo.png`;
}

export function daysUntil(date: Date): number {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const diff = new Date(date).getTime() - hoy.getTime();
  return Math.ceil(diff / (1000 * 3600 * 24));
}

export function getExpiryStatus(date: Date): { label: string; color: string } {
  const days = daysUntil(date);
  if (days < 0) return { label: "Vencido", color: "text-red-600" };
  if (days <= 15) return { label: `Vence en ${days} día${days === 1 ? '' : 's'}`, color: "text-amber-600" };
  if (days <= 30) return { label: `Vence en ${days} días`, color: "text-yellow-600" };
  return { label: `${days} días`, color: "text-green-600" };
}
