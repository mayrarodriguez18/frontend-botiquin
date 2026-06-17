import { apiFetch } from "./api";

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    username: string;
    nombre: string;
  };
}

export interface User {
  id_user: number;
  nombre_completo: string;
  username: string;
  estado: boolean;
  id_rol: number;
  id_centro: number | null;
  rol?: { id_rol: number; nombre_rol: string };
  centro?: { id_centro: number; nombre: string } | null;
}

export const authService = {
  login: (username: string, password: string) =>
    apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  register: (data: any) =>
    apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  checkStatus: () => apiFetch("/auth/check-status"),

  getMiCentro: () => apiFetch<{ centroId: number | null }>("/auth/mi-centro"),

  findAllUsers: () => apiFetch<User[]>("/auth/usuarios"),

  findOneUser: (id: number) => apiFetch<User>(`/auth/usuarios/${id}`),

  updateUser: (id: number, data: any) =>
    apiFetch(`/auth/usuarios/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  removeUser: (id: number) =>
    apiFetch(`/auth/usuarios/${id}`, { method: "DELETE" }),
};
