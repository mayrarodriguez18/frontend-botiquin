"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu as MenuIcon, X as XIcon, Users, Tag, MapPin, Pill,
  Box, Layers, BarChart, ChevronDown, ChevronRight, LogOut,
  Settings, Activity, Image as ImageIcon, Loader2, Send, ArrowRightLeft, Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { fetchLogoUrl } from "@/lib/utils";
import { distribucionesService } from "@/services/distribuciones.service";

type Section = {
  label: string;
  icon: typeof Users;
  roles: string[];
  items: { label: string; href: string; icon: typeof Users; color: string; roles?: string[] }[];
};

const sections: Section[] = [
  {
    label: "Administración",
    icon: Users,
    roles: ["ADMINGENERAL"],
    items: [
      { label: "Admin médicos", href: "/usuarios", icon: Users, color: "bg-emerald-100 text-emerald-600" },
      { label: "Centros", href: "/centros_salud", icon: MapPin, color: "bg-amber-100 text-amber-600" },
      { label: "Categorías", href: "/categorias", icon: Tag, color: "bg-violet-100 text-violet-600" },
    ],
  },
  {
    label: "Medicamentos",
    icon: Pill,
    roles: ["ADMINGENERAL", "ADMINMEDICO"],
    items: [
      { label: "Medicamentos", href: "/medicamentos", icon: Pill, color: "bg-pink-100 text-pink-600" },
    ],
  },
  {
    label: "Inventario",
    icon: Activity,
    roles: ["ADMINGENERAL", "ADMINMEDICO", "ADMINCENTRO"],
    items: [
      { label: "Inventario", href: "/inventario", icon: Box, color: "bg-sky-100 text-sky-600" },
      { label: "Lotes", href: "/lotes", icon: Layers, color: "bg-rose-100 text-rose-600" },
      { label: "Distribución", href: "/distribucion", icon: Send, color: "bg-violet-100 text-violet-600", roles: ["ADMINGENERAL"] },
      { label: "Entradas y Salidas", href: "/movimientos", icon: ArrowRightLeft, color: "bg-teal-100 text-teal-600" },
    ],
  },
  {
    label: "Distribuciones",
    icon: Truck,
    roles: ["ADMINGENERAL", "ADMINMEDICO"],
    items: [
      { label: "Distribuciones", href: "/distribuciones", icon: Truck, color: "bg-indigo-100 text-indigo-600" },
    ],
  },
  {
    label: "Reportes",
    icon: BarChart,
    roles: ["ADMINGENERAL", "ADMINCENTRO"],
    items: [
      { label: "Reportes", href: "/reportes", icon: BarChart, color: "bg-lime-100 text-lime-600" },
    ],
  },
  {
    label: "Sistema",
    icon: Settings,
    roles: ["ADMINGENERAL"],
    items: [
      { label: "Configuración", href: "/configuracion", icon: ImageIcon, color: "bg-slate-100 text-slate-600" },
    ],
  },
];

const RUTAS_POR_ROL: Record<string, string[]> = {
  ADMINGENERAL: [
    "/usuarios",
    "/categorias",
    "/centros_salud",
    "/medicamentos",
    "/inventario",
    "/lotes",
    "/distribucion",
    "/movimientos",
    "/distribuciones",
    "/reportes",
    "/configuracion",
  ],
  ADMINMEDICO: ["/medicamentos", "/inventario", "/lotes", "/movimientos", "/distribuciones"],
  ADMINCENTRO: ["/inventario", "/lotes", "/movimientos", "/reportes"],
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>(["Administración", "Medicamentos", "Inventario", "Distribuciones", "Reportes"]);
  const [logoSrc, setLogoSrc] = useState("");
  const [pendientesDistribucion, setPendientesDistribucion] = useState(0);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    fetchLogoUrl().then(setLogoSrc);
  }, []);

  const roleName = user?.rol?.nombre_rol || "";

  useEffect(() => {
    if (loading || !user || !roleName) return;
    const rutas = RUTAS_POR_ROL[roleName] ?? [];
    const tieneAcceso = rutas.some(
      (ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`),
    );
    if (!tieneAcceso) {
      router.replace(roleName === "ADMINMEDICO" ? "/medicamentos" : "/inventario");
    }
  }, [loading, user, roleName, pathname, router]);

  useEffect(() => {
    if (loading || !user || !roleName) return;
    distribucionesService
      .findAll()
      .then((data) => {
        setPendientesDistribucion(
          Array.isArray(data) ? data.filter((d) => d.estado === "PENDIENTE").length : 0,
        );
      })
      .catch(() => setPendientesDistribucion(0));
  }, [loading, user, roleName, pathname]);

  const visibleSections = sections
    .map((s) => ({
      ...s,
      items: s.items.filter((item) => !item.roles || item.roles.includes(roleName)),
    }))
    .filter((s) => s.roles.includes(roleName) && s.items.length > 0);

  const toggleSection = (label: string) => {
    setExpandedSections((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-sky-600 mx-auto mb-4" />
          <p className="text-slate-500 text-sm">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className={`hidden md:flex flex-col bg-white border-r transition-all duration-200 ${collapsed ? "w-16" : "w-64"}`}>
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            {logoSrc ? (
              <img src={logoSrc} alt="Logo" className="h-8 w-8 rounded object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            ) : (
              <div className="h-8 w-8 rounded bg-sky-100 flex items-center justify-center text-sky-700 font-bold text-sm">B</div>
            )}
            {!collapsed && (
              <div>
                <p className="text-sm font-semibold text-slate-800 leading-tight">Botiquín</p>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider">Panel</p>
              </div>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={() => setCollapsed((c) => !c)} aria-label="Toggle sidebar">
            {collapsed ? <MenuIcon className="h-4 w-4" /> : <XIcon className="h-4 w-4" />}
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {visibleSections.map((section) => {
            const isExpanded = expandedSections.includes(section.label);
            const SectionIcon = section.icon;
            return (
              <div key={section.label}>
                <button
                  onClick={() => toggleSection(section.label)}
                  className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition ${collapsed ? "justify-center" : ""}`}
                >
                  <SectionIcon className="h-3.5 w-3.5" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left">{section.label}</span>
                      {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                    </>
                  )}
                </button>
                {isExpanded && (
                  <ul className="space-y-0.5 mt-0.5">
                    {section.items.map((item) => {
                      const isActive = pathname === item.href;
                      const Icon = item.icon;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className={`group flex items-center rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"} ${collapsed ? "justify-center px-0" : ""}`}
                            title={collapsed ? item.label : undefined}
                          >
                            <div className={`h-7 w-7 rounded flex items-center justify-center ${item.color} ${isActive ? "ring-2 ring-sky-200" : ""}`}>
                              <Icon className="h-3.5 w-3.5" />
                            </div>
                            {!collapsed && <span className="ml-3">{item.label}</span>}
                            {item.href === "/distribuciones" && pendientesDistribucion > 0 && (
                              <span className="ml-auto rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                                {pendientesDistribucion}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="p-3 border-t space-y-2">
            <div className="px-2 text-xs text-slate-400">
              <p className="font-medium text-slate-700 truncate">{user.nombre_completo}</p>
              <p className="uppercase tracking-wider">{user.rol?.nombre_rol}</p>
              {user.centro?.nombre && <p className="truncate">{user.centro.nombre}</p>}
            </div>
            <Button variant="outline" size="sm" onClick={logout} className="w-full gap-2">
              <LogOut className="h-4 w-4" />
              Cerrar sesión
            </Button>
          </div>
        )}
        {collapsed && (
          <div className="p-3 border-t flex justify-center">
            <Button variant="ghost" size="sm" onClick={logout} aria-label="Cerrar sesión">
              <LogOut className="h-4 w-4 text-slate-500" />
            </Button>
          </div>
        )}
      </aside>

      {/* Mobile top header */}
      <div className="flex-1 min-w-0">
        <div className="border-b border-slate-200 bg-white px-4 py-3 shadow-sm md:hidden">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              >
                {menuOpen ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
              </Button>
              {logoSrc ? (
                <img src={logoSrc} alt="Logo" className="h-8 w-8 rounded object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              ) : (
                <div className="h-8 w-8 rounded bg-sky-100 flex items-center justify-center text-sky-700 font-bold text-sm">B</div>
              )}
              <div>
                <p className="text-base font-semibold text-slate-800">Botiquín</p>
                <p className="text-xs text-slate-400">Panel administrativo</p>
              </div>
            </div>
          </div>

          {menuOpen && (
            <div className="mt-3 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm md:hidden">
              <div className="px-2 pb-2 border-b text-sm text-slate-500">
                <p className="font-medium text-slate-700">{user.nombre_completo}</p>
                <p className="uppercase tracking-wider text-xs">{user.rol?.nombre_rol}</p>
              </div>
              {visibleSections.map((section) => {
                const isExpanded = expandedSections.includes(section.label);
                return (
                  <div key={section.label}>
                    <button
                      onClick={() => toggleSection(section.label)}
                      className="w-full flex items-center gap-2 px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                      <span className="flex-1 text-left">{section.label}</span>
                      {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                    </button>
                    {isExpanded && (
                      <div className="ml-2 mt-1 space-y-1">
                        {section.items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${pathname === item.href ? "bg-white text-slate-900 shadow" : "text-slate-700 hover:bg-white hover:shadow"}`}
                          >
                            {item.label}
                            {item.href === "/distribuciones" && pendientesDistribucion > 0 && (
                              <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                                {pendientesDistribucion}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <Button variant="outline" size="sm" onClick={logout} className="w-full gap-2">
                <LogOut className="h-4 w-4" />
                Cerrar sesión
              </Button>
            </div>
          )}
        </div>

        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
