interface UsuarioTableProps {
  usuarios: any[];
  onEdit?: (user: any) => void;
  onDelete?: (user: any) => void;
}

export default function UsuarioTable({ usuarios, onEdit, onDelete }: UsuarioTableProps) {
  return (
    <div className="rounded-xl border shadow-sm bg-white overflow-hidden">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 text-slate-600 font-medium">
          <tr>
            <th className="p-4">Nombre</th>
            <th className="p-4">Usuario</th>
            <th className="p-4">Rol</th>
            <th className="p-4">Estado</th>
            <th className="p-4">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {usuarios.length > 0 ? (
            usuarios.map((u) => (
              <tr key={u.id_user} className="hover:bg-slate-50">
                <td className="p-4">{u.nombre_completo}</td>
                <td className="p-4 text-slate-500">{u.username}</td>
                <td className="p-4">
                  <span className="px-2 py-1 rounded-full bg-slate-100 text-xs font-semibold">
                    {u.rol?.nombre_rol || (u.id_rol === 1 ? 'Administrador general' : u.id_rol === 2 ? 'Admin médico' : 'Admin de centro')}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${u.estado ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                    {u.estado ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex gap-2">
                    {onEdit && (
                      <button
                        onClick={() => onEdit(u)}
                        className="px-3 py-1 text-xs font-medium text-white bg-sky-600 rounded hover:bg-sky-700"
                      >
                        Editar
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(u)}
                        className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded hover:bg-red-700"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="p-8 text-center text-slate-400">Cargando o no hay usuarios registrados...</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
