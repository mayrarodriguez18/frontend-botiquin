import { apiFetch } from "./api";

export interface Categoria {
  id_categoria: number;
  nombre: string;
}

export const categoriasService = {
  findAll: () => apiFetch<Categoria[]>("/categorias"),

  findOne: (id: number) => apiFetch<Categoria>(`/categorias/${id}`),

  create: (data: { nombre: string }) =>
    apiFetch<Categoria>("/categorias", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: number, data: Partial<Categoria>) =>
    apiFetch<Categoria>(`/categorias/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  remove: (id: number) =>
    apiFetch(`/categorias/${id}`, { method: "DELETE" }),
};
