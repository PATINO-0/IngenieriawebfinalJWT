import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

const Navbar: React.FC = () => {
  const { me, token, logout } = useAuth();
  const navigate = useNavigate();

  // Inicializa el tema al cargar
  useEffect(() => {
    const root = document.documentElement;
    const saved = localStorage.getItem("theme");
    if (saved) {
      root.classList.toggle("dark", saved === "dark");
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      root.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.classList.toggle("dark") ? "dark" : "light";
    localStorage.setItem("theme", next);
    document.dispatchEvent(new CustomEvent("theme:changed", { detail: { theme: next } }));
  };

  const onLogout = () => {
    logout();
    navigate("/api/login");
  };

  return (
    <header className="h-14 sticky top-0 z-10 bg-white/70 dark:bg-slate-900/60 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="container mx-auto px-4 h-full flex items-center justify-between">
        {/* Izquierda */}
        <Link to="/" className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
          <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500 text-white">U</div>
          <span>UCC : Prácticas Desarrollo</span>
        </Link>

        {/* Derecha */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 transition"
          >
            Tema
          </button>

          {!token ? (
            <>
              <Link to="/api/login" className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200">
                Ingresar
              </Link>
              <Link to="/api/register" className="px-3 py-1.5 rounded bg-emerald-600 text-white">
                Registrarse
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/api/profile" className="text-slate-700 dark:text-slate-200">
                {me?.email} <span className="ml-1 text-xs px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700">{me?.role}</span>
              </Link>
              <button onClick={onLogout} className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700">
                Salir
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
