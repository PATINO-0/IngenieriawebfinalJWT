import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  FaHome, FaCube, FaColumns, FaMicrophone, FaShapes,
  FaCalculator, FaRuler, FaKey, FaMouse, FaList
} from "react-icons/fa";

interface SidebarItem { label: string; route: string; icon?: React.ReactNode; roles?: Array<'admin'|'seller'|'customer'> | 'auth' | 'guest'; }

const items: SidebarItem[] = [
  { label: "Inicio", route: "/", icon: <FaHome /> },
  { label: "Three.js Demo", route: "/three", icon: <FaCube /> },
  { label: "Responsive Layouts", route: "/layouts", icon: <FaColumns /> },
  { label: "Text-to-Speech", route: "/tts", icon: <FaMicrophone /> },
  { label: "Figuras Geometricas", route: "/three_2", icon: <FaShapes /> },

  // API (todas protegidas: backend requiere JWT para /products /categories /profile /orders)
  { label: "Login (API)", route: "/api/login", icon: <FaKey />, roles: 'guest' },
  { label: "Registrarse (API)", route: "/api/register", icon: <FaKey />, roles: 'guest' },

  { label: "Productos (API)", route: "/api/products", icon: <FaCube />, roles: 'auth' },
  { label: "Crear Producto (API)", route: "/api/products/new", icon: <FaCube />, roles: ['admin','seller'] },
  { label: "Categorías (API)", route: "/api/categories", icon: <FaList />, roles: 'auth' },
  { label: "Perfil / Mis Órdenes", route: "/api/profile", icon: <FaMouse />, roles: 'auth' },
  { label: "Ordenar (API)", route: "/api/order-builder", icon: <FaShapes />, roles: 'auth' },
];

const exerciseItems: SidebarItem[] = [
  { label: "Tablas de Multiplicar", route: "/tablasmul", icon: <FaCalculator /> },
  { label: "Conversor de Unidades", route: "/conversorunid", icon: <FaRuler /> },
  { label: "Validadador de Contraseñas", route: "/validcontrasena", icon: <FaKey /> },
  { label: "Contador de Clics con Almacenamiento", route: "/contadorclics", icon: <FaMouse /> },
  { label: "Lista de Tareas", route: "/listareas", icon: <FaList /> },
];

export default function Sidebar() {
  const [openMain, setOpenMain] = useState(false);
  const [openExercises, setOpenExercises] = useState(false);
  const { token, hasRole } = useAuth();

  const canSee = (it: SidebarItem) => {
    if (!it.roles) return true;
    if (it.roles === 'guest') return !token;
    if (it.roles === 'auth') return !!token;
    return hasRole(...it.roles);
  };

  const renderNavItem = (it: SidebarItem) => {
    if (!canSee(it)) return null;
    return (
      <NavLink
        key={it.route}
        to={it.route}
        className={({ isActive }) =>
          `w-full text-left flex items-center gap-2 justify-between rounded-lg px-3 py-2 text-slate-700 dark:text-slate-300 
           hover:bg-slate-50 dark:hover:bg-slate-800 
           ${isActive ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300" : ""}`
        }
      >
        <div className="flex items-center gap-2">{it.icon} {it.label}</div>
      </NavLink>
    );
  };

  return (
    <aside className="hidden md:block w-full md:w-[240px] border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div className="p-3 space-y-1">
        <button
          onClick={() => setOpenMain(!openMain)}
          className="w-full text-left flex items-center justify-between rounded-lg px-3 py-2 text-slate-700 dark:text-slate-300 
                     hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
        >
          Menú Principal
          <span>{openMain ? "▲" : "▼"}</span>
        </button>
        {openMain && <div className="pl-4 space-y-1">{items.map(renderNavItem)}</div>}

        <button
          onClick={() => setOpenExercises(!openExercises)}
          className="w-full text-left flex items-center justify-between rounded-lg px-3 py-2 text-slate-700 dark:text-slate-300 
                     hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
        >
          Ejercicios - Jtest
          <span>{openExercises ? "▲" : "▼"}</span>
        </button>
        {openExercises && <div className="pl-4 space-y-1">{exerciseItems.map(renderNavItem)}</div>}
      </div>
    </aside>
  );
}
