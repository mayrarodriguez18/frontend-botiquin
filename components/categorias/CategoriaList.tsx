interface CategoriaListProps {
  categorias: Array<{ id_categoria: number; nombre: string }>;
}

export default function CategoriaList({ categorias }: CategoriaListProps) {
  return (
    <div className="space-y-2">
      {categorias.map((cat) => (
        <div key={cat.id_categoria} className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50 transition-colors">
          <span className="text-sm font-medium text-slate-700">{cat.nombre}</span>
          <span className="text-xs text-slate-400 font-mono">ID: {cat.id_categoria}</span>
        </div>
      ))}
    </div>
  );
}
