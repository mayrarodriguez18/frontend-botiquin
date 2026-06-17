import { apiFetch } from "./api";
import type { InventarioItem } from "./lotes.service";

export const inventarioService = {
  findAll: () => apiFetch<InventarioItem[]>("/inventario-centros"),

  findByCentro: (id: number) =>
    apiFetch<InventarioItem[]>(`/inventario-centros/centro/${id}`),
};
