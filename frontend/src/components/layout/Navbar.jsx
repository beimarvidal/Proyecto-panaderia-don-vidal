import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { getAlertasPendientes } from "../../services/alertService";
import { clearAuth } from "../../services/authStorage";
import { getSessionUser } from "../../services/sessionUser";
import Badge from "../common/Badge";

function Navbar({
  onToggleSidebar,
  onOpenMobileSidebar,
  darkMode = false,
  onToggleDarkMode,
}) {
  const navigate = useNavigate();
  const [pendingAlerts, setPendingAlerts] = useState(0);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const userMenuRef = useRef(null);

  const sessionUser = getSessionUser();

  useEffect(() => {
    loadAlerts();

    const interval = setInterval(loadAlerts, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadAlerts = async () => {
    try {
      const data = await getAlertasPendientes();
      setPendingAlerts(Array.isArray(data) ? data.length : 0);
    } catch {
      setPendingAlerts(0);
    }
  };

  const handleLogout = () => {
    clearAuth();
    navigate("/", { replace: true });
  };

  const handleMenuClick = () => {
    if (window.innerWidth < 1024) {
      onOpenMobileSidebar?.();
    } else {
      onToggleSidebar?.();
    }
  };

  const roleVariantMap = {
    Administrador: "info",
    Supervisor: "warning",
    Empleado: "neutral",
    Vendedor: "success",
    Producción: "violet",
    Almacén: "danger",
    Gerente: "warning",
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/50 bg-white/80 backdrop-blur-2xl transition-all duration-300 dark:border-slate-800/50 dark:bg-slate-950/80">
      
      {/* Glow superior */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />

      <div className="flex items-center justify-between gap-4 px-4 py-3 lg:px-6">

        {/* IZQUIERDA */}
        <div className="flex items-center gap-4">

          {/* Botón menú */}
          <button
            onClick={handleMenuClick}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <Menu size={18} />
          </button>

          {/* Título */}
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              Sistema de Gestión
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Panel Don Vidal
            </p>
          </div>
        </div>

        {/* BUSCADOR */}
        <div className="hidden flex-1 justify-center md:flex">
          <div className={`relative w-full max-w-md ${searchFocused ? "scale-105" : ""}`}>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Buscar..."
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-4 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>

        {/* DERECHA */}
        <div className="flex items-center gap-2">

          {/* Dark mode */}
          <button
            onClick={onToggleDarkMode}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Alertas */}
          <button
            onClick={() => navigate("/alerts")}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
          >
            <Bell size={18} />
            {pendingAlerts > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-red-500 px-1.5 text-[10px] text-white">
                {pendingAlerts}
              </span>
            )}
          </button>

          {/* Usuario */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D4A017] text-white font-bold">
                {sessionUser?.initial || "U"}
              </div>

              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold">{sessionUser?.name}</p>
                <Badge
                  variant={roleVariantMap[sessionUser?.role] || "neutral"}
                  icon={ShieldCheck}
                  className="text-[10px]"
                >
                  {sessionUser?.role}
                </Badge>
              </div>

              <ChevronDown size={16} />
            </button>

            {/* Dropdown */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border bg-white p-2 shadow-xl dark:bg-slate-900">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50"
                >
                  <LogOut size={16} />
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;