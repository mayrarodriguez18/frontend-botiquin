"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { API_BASE } from "@/services/api";

export type AuthUser = {
  id_user: number;
  username: string;
  nombre_completo: string;
  estado: boolean;
  id_rol: number;
  id_centro: number | null;
  rol?: { id_rol: number; nombre_rol: string };
  centro?: { id_centro: number; nombre: string } | null;
};

type AuthContextType = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ token: string; user: AuthUser }>;
  logout: () => void;
  isAdminGeneral: boolean;
  isAdminMedico: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("botiquin-auth");
    if (savedToken) {
      setToken(savedToken);
      fetch(`${API_BASE}/auth/check-status`, {
        headers: { Authorization: `Bearer ${savedToken}` },
      })
        .then((res) => {
          if (!res.ok) throw new Error("Token inválido");
          return res.json();
        })
        .then((data) => {
          if (data?.user) setUser(data.user);
        })
        .catch(() => {
          localStorage.removeItem("botiquin-auth");
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username: string, password: string) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.message || data?.error || "Credenciales no válidas");
    }
    localStorage.setItem("botiquin-auth", data.token);
    setToken(data.token);
    const statusRes = await fetch(`${API_BASE}/auth/check-status`, {
      headers: { Authorization: `Bearer ${data.token}` },
    });
    if (statusRes.ok) {
      const statusData = await statusRes.json();
      if (statusData?.user) {
        setUser(statusData.user);
        return { token: data.token, user: statusData.user };
      }
    }
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("botiquin-auth");
    setUser(null);
    setToken(null);
  };

  const isAdminGeneral = user?.rol?.nombre_rol === "ADMINGENERAL";
  const isAdminMedico = user?.rol?.nombre_rol === "ADMINMEDICO";

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAdminGeneral, isAdminMedico }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de un AuthProvider");
  return ctx;
}
