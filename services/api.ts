export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002/api/v1";

export function getAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("botiquin-auth");
  if (!token) return {};
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

function handleUnauthorized() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("botiquin-auth");
    window.location.href = "/login";
  }
}

export async function apiFetch<T = any>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
        ...options?.headers,
      },
    });
  } catch (err: any) {
    throw new Error(`Error de conexión con el servidor (${API_BASE}${path}). Verifica que el backend esté corriendo en el puerto correcto.`);
  }

  if (res.status === 401) {
    handleUnauthorized();
    throw new Error("Sesión expirada. Redirigiendo al login...");
  }

  if (res.status === 403) {
    throw new Error("No tienes permisos para realizar esta acción.");
  }

  let data: any;
  try {
    data = await res.json();
  } catch {
    const text = await res.text().catch(() => "");
    throw new Error(`Respuesta inválida del servidor: ${text || res.statusText}`);
  }

  if (!res.ok) {
    throw new Error(data?.message || data?.error || `Error ${res.status}`);
  }
  return data;
}