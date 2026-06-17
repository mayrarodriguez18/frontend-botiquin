import Link from "next/link";
import { API_HOST } from "@/lib/utils";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center min-h-screen bg-gradient-to-br from-sky-50 to-slate-100">
      <main className="flex flex-col items-center gap-8 py-16 px-10">
        <div className="h-28 w-56 relative flex items-center justify-center">
          <img
            src={`${API_HOST}/uploads/logo.png`}
            alt="Logo Botiquín del Pueblo"
            className="h-full w-auto object-contain"
          />
        </div>
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-slate-800">
            Botiquín del Pueblo
          </h1>
          <p className="mt-3 text-lg text-slate-500">
            Sistema de gestión de inventarios y suministros médicos
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex h-12 items-center justify-center rounded-full bg-sky-600 px-8 text-white font-medium hover:bg-sky-700 transition-all shadow-lg"
        >
          Iniciar Sesión
        </Link>
      </main>
    </div>
  );
}
