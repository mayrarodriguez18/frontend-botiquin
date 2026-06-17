import { apiFetch } from "./api";

export interface Medicamento {
  id_medicamento: number;
  nombre: string;
  componente_activo: string;
  concentracion: string;
  id_categoria: number;
  categoria?: { id: number; nombre: string };
}

export const medicamentosService = {
  findAll: (search?: string) => {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    return apiFetch<Medicamento[]>(`/medicamentos${query}`);
  },

  findOne: (id: number) => apiFetch<Medicamento>(`/medicamentos/${id}`),

  create: (data: {
    nombre: string;
    componente_activo: string;
    concentracion: string;
    id_categoria: number;
  }) =>
    apiFetch<Medicamento>("/medicamentos", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: number, data: Partial<Medicamento>) =>
    apiFetch<Medicamento>(`/medicamentos/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  remove: (id: number) =>
    apiFetch(`/medicamentos/${id}`, { method: "DELETE" }),
};
