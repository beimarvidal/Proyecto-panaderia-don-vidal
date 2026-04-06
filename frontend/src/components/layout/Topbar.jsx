import { useEffect, useState } from "react";
import {
  Bell,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Store,
  Sun,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { clearAuth } from "../../services/authStorage";
import { getSessionUser } from "../../services/sessionUser";
import { getAlertasPendientes } from "../../services/alertService";
import { useToast } from "../../context/ToastContext";
import Badge from "../common/Badge";

function Topbar({
  onToggleSidebar,
  onOpenMobileSidebar,
  darkMode,
  onToggleDarkMode,
}) {
  const navigate = useNavigate();
  const sessionUser = getSessionUser();
  const { showToast } = useToast();

  const [pendingAlerts, setPendingAlerts] = useState(0);
  const [toastShown, setToastShown] = useState(false);

  useEffect(() => {
    loadAlerts();

    const interval = setInterval(() => {
      loadAlerts();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const loadAlerts = async () => {
    try {
      const data = await getAlertasPendientes();
      const total = Array.isArray(data) ? data.length : 0;

      setPendingAlerts(total);

      if (total > 0 && !toastShown) {
        showToast({
          type: total >= 3 ? "danger" : "warning",
          title: "Alertas pendientes",
          message:
            total === 1
              ? "Tienes 1 alerta pendiente por revisar."
              : `Tienes ${total} alertas pendientes por revisar.`,
        });

        setToastShown(true);
      }
    } catch (error) {
      console.error("Error cargando alertas", error);
      setPendingAlerts(0);
    }
  };

  const handleLogout = () => {
    clearAuth();
    navigate("/", { replace: true });
  };

  const handleMenuClick = () => {
    if (window.innerWidth < 768) {
      onOpenMobileSidebar();
    } else {
      onToggleSidebar();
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
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-[#F8F5F0]/90 backdrop-blur transition-colors duration-300 dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              className="rounded-2xl border border-slate-200 bg-white p-3 text-slate-700 shadow-sm transition hover:scale-105 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              onClick={handleMenuClick}
              title="Abrir o cerrar menú"
              type="button"
            >
              <Menu size={20} />
            </button>

            <div className="flex items-center gap-3 transition-all duration-300 ease-in-out">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1E3A5F] text-white shadow-sm transition-transform duration-300 hover:scale-105">
                <Store size={22} />
              </div>

              <div className="leading-4">
                <p className="text-xl font-bold text-[#1E3A5F] dark:text-slate-100">
                  Don Vidal
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Sistema web
                </p>
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <button
              onClick={onToggleDarkMode}
              className="rounded-2xl border border-slate-200 bg-white p-3 text-slate-700 shadow-sm transition hover:scale-105 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              title="Cambiar tema"
              type="button"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              className="relative rounded-2xl border border-slate-200 bg-white p-3 text-slate-700 shadow-sm transition hover:scale-105 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              onClick={() => navigate("/alerts")}
              title="Ver alertas"
              type="button"
            >
              <Bell size={18} />

              {pendingAlerts > 0 && (
                <span className="absolute -right-1 -top-1 min-w-[20px] rounded-full bg-red-500 px-1.5 py-0.5 text-center text-[10px] font-bold text-white shadow">
                  {pendingAlerts > 99 ? "99+" : pendingAlerts}
                </span>
              )}
            </button>

            <div className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition-all duration-300 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4E6B2] text-base font-bold text-[#1E3A5F] shadow-inner">
                {sessionUser.initial}
              </div>

              <div className="min-w-[150px]">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sesión activa
                </p>
                <p className="text-base font-bold leading-5 text-slate-800 dark:text-slate-100">
                  {sessionUser.name}
                </p>

                <div className="mt-2">
                  <Badge
                    variant={roleVariantMap[sessionUser.role] || "neutral"}
                    icon={ShieldCheck}
                    className="px-3 py-1 text-[11px]"
                  >
                    {sessionUser.role}
                  </Badge>
                </div>
              </div>

              <div className="h-10 w-px bg-slate-200 dark:bg-slate-700" />

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:scale-105 hover:bg-red-100 dark:border-red-900 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900"
                type="button"
              >
                <LogOut size={16} />
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>

        <div className="relative w-full max-w-xl">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
          />
          <input
            type="text"
            placeholder="Buscar..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-500 dark:focus:ring-slate-800"
          />
        </div>
      </div>
    </header>
  );
}

export default Topbar;