import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface LoteItem {
  codigo_lote: string;
  fecha_vencimiento: string;
  cantidad: number;
}

interface LoteListProps {
  lotes: LoteItem[];
}

function getLoteStatus(fechaVencimiento: string) {
  const fecha = new Date(fechaVencimiento);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  if (Number.isNaN(fecha.getTime())) {
    return { label: "Fecha inválida", classes: "bg-slate-100 text-slate-700" };
  }

  const dias = Math.ceil((fecha.getTime() - hoy.getTime()) / 86400000);

  if (dias < 0) {
    return { label: "Vencido", classes: "bg-red-100 text-red-700" };
  }

  if (dias <= 30) {
    return { label: "Por vencer", classes: "bg-amber-100 text-amber-700" };
  }

  return { label: "Válido", classes: "bg-emerald-100 text-emerald-700" };
}

export default function LoteList({ lotes }: LoteListProps) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Historial de Lotes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {lotes.length > 0 ? (
          lotes.map((lote, index) => {
            const status = getLoteStatus(lote.fecha_vencimiento);
            const fecha = new Date(lote.fecha_vencimiento);
            return (
              <div key={index} className="grid gap-3 rounded-2xl border border-slate-200 p-4 md:grid-cols-[1fr_auto]">
                <div>
                  <p className="font-semibold">{lote.codigo_lote}</p>
                  <p className="text-sm text-slate-500">Vence: {isNaN(fecha.getTime()) ? "Fecha inválida" : fecha.toLocaleDateString()}</p>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.classes}`}>
                    {status.label}
                  </span>
                  <span className="text-right text-sm font-semibold text-emerald-700">{lote.cantidad} u.</span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            No hay lotes para mostrar.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
