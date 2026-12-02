import { apiFetch } from "./api";

export interface CentroSalud {
  id_centro: number;
  nombre: string;
  direccion: string;
  esHospitalCentral?: boolean;
}

export const centrosService = {
  findAll: () => apiFetch<CentroSalud[]>("/centros-salud"),

  findAllPublicos: () => apiFetch<CentroSalud[]>("/centros-salud/publicos"),

  findOne: (id: number) => apiFetch<CentroSalud>(`/centros-salud/${id}`),

  create: (data: { nombre: string; direccion?: string }) =>
    apiFetch<CentroSalud>("/centros-salud", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  remove: (id: number) =>
    apiFetch(`/centros-salud/${id}`, { method: "DELETE" }),
};
