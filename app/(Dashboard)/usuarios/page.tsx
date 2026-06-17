"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { authService, type User } from '@/services/auth.service';
import { useAuth } from '@/context/AuthContext';
import UsuarioForm from '@/components/usuarios/UsuarioForm';
import UsuarioTable from '@/components/usuarios/UsuarioTable';

export default function UsuariosPage() {
  const { user } = useAuth();
  const [usuarios, setUsuarios] = useState<User[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [deletingUser, setDeletingUser] = useState<any | null>(null);
  const [rol, setRol] = useState("2");
  const [estado, setEstado] = useState("true");
  const [loadingList, setLoadingList] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchUsuarios = async () => {
    try {
      setLoadingList(true);
      const data = await authService.findAllUsers();
      setUsuarios(Array.isArray(data) ? data : []);
      setError("");
    } catch (error: any) {
      setError(error?.message || "Error al cargar usuarios");
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const handleCreateUsuario = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const formData = new FormData(e.currentTarget);

    try {
      await authService.register({
        nombreCompleto: formData.get('nombre_completo'),
        username: formData.get('username'),
        password: formData.get('password'),
        estado: estado === 'true',
        id_rol: Number(rol),
        id_centro: user?.id_centro ?? 1,
      });
      setIsModalOpen(false);
      fetchUsuarios();
    } catch (error: any) {
      setError(error?.message || "Error al guardar el usuario");
    } finally {
      setSaving(false);
    }
  };

  const handleEditUsuario = (user: any) => {
    setEditingUser(user);
    setRol(String(user.id_rol));
    setEstado(String(user.estado));
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser) return;
    setSaving(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const payload: any = {};

    const nombreCompleto = formData.get('nombre_completo') as string;
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;
    const newEstado = estado === 'true';

    if (nombreCompleto) payload.nombreCompleto = nombreCompleto;
    if (username) payload.username = username;
    if (password) payload.password = password;
    payload.estado = newEstado;
    payload.id_rol = Number(rol);

    try {
      await authService.updateUser(editingUser.id_user, payload);
      setEditingUser(null);
      fetchUsuarios();
    } catch (error: any) {
      setError(error?.message || "Error al actualizar el usuario");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUsuario = async () => {
    if (!deletingUser) return;
    setSaving(true);
    setError("");

    try {
      await authService.removeUser(deletingUser.id_user);
      setDeletingUser(null);
      fetchUsuarios();
    } catch (error: any) {
      setError(error?.message || "Error al eliminar el usuario");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 space-y-8 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Control de Personal</h2>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-emerald-600 hover:bg-emerald-700">+ Nuevo Usuario</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Nuevo Usuario</DialogTitle>
              <DialogDescription>Completa los datos del nuevo personal.</DialogDescription>
            </DialogHeader>
            {error && <p className="text-sm text-red-600 bg-red-50 rounded p-2">{error}</p>}
            <UsuarioForm
              rol={rol}
              estado={estado}
              onRolChange={setRol}
              onEstadoChange={setEstado}
              onSubmit={handleCreateUsuario}
            />
          </DialogContent>
        </Dialog>
      </div>

      {error && !isModalOpen && !editingUser && !deletingUser && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingUser} onOpenChange={(open) => { if (!open) { setEditingUser(null); setError(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
            <DialogDescription>Modifica los datos del usuario.</DialogDescription>
          </DialogHeader>
          {error && <p className="text-sm text-red-600 bg-red-50 rounded p-2">{error}</p>}
          {editingUser && (
            <UsuarioForm
              rol={rol}
              estado={estado}
              onRolChange={setRol}
              onEstadoChange={setEstado}
              onSubmit={handleEditSubmit}
              initialData={editingUser}
              isEditing
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deletingUser} onOpenChange={(open) => { if (!open) { setDeletingUser(null); setError(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar Usuario</DialogTitle>
            <DialogDescription>
              {error && <span className="text-sm text-red-600 mb-2 block">{error}</span>}
              ¿Estás seguro de eliminar a <strong>{deletingUser?.nombre_completo}</strong>?
              Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeletingUser(null)}>Cancelar</Button>
            <Button className="bg-red-600 hover:bg-red-700" onClick={handleDeleteUsuario} disabled={saving}>
              {saving ? "Eliminando..." : "Eliminar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {loadingList ? (
        <p className="text-sm text-slate-500 animate-pulse">Cargando usuarios...</p>
      ) : (
        <UsuarioTable
          usuarios={usuarios}
          onEdit={handleEditUsuario}
          onDelete={(u) => setDeletingUser(u)}
        />
      )}
    </div>
  );
}