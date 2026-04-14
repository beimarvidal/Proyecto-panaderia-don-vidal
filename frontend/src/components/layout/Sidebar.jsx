import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Store,
  X,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Settings,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";
import { menuItems } from "../../routes/menuConfig";
import { cn } from "../../utils/cn";

function Sidebar({
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
}) {
  const location = useLocation();

  const [openGroups, setOpenGroups] = useState({
    Gestión: true,
    Inventario: true,
    "Producción y ventas": true,
    Inteligencia: true,
  });

  const toggleGroup = (label) => {
    setOpenGroups((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const isChildActive = (children = []) => {
    return children.some((child) => location.pathname === child.path);
  };

  return (
    <>
      {/* Overlay móvil */}
      <div
        className={cn(
          "fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-full shrink-0 overflow-hidden border-r transition-all duration-500 ease-out lg:static lg:translate-x-0",
          "border-slate-200/50 bg-white/80 backdrop-blur-2xl",
          "dark:border-slate-800/50 dark:bg-slate-950/90",
          "shadow-[0_0_60px_rgba(0,0,0,0.05)] dark:shadow-[0_0_60px_rgba(0,0,0,0.5)]",
          isOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "lg:w-20" : "lg:w-72",
          "w-72"
        )}
      >
        {/* Fondo decorativo */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -left-20 h-40 w-40 rounded-full bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 blur-3xl dark:from-emerald-500/10 dark:to-cyan-500/10" />
          <div className="absolute bottom-20 -right-10 h-32 w-32 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 blur-3xl dark:from-amber-500/10 dark:to-orange-500/10" />
        </div>

        <div className="relative flex h-full flex-col">
          {/* Header */}
          <div className="relative border-b border-slate-200/50 dark:border-slate-800/50">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-transparent to-amber-500/5" />

            <div
              className={cn(
                "relative flex items-center gap-3 p-4 transition-all duration-300",
                isCollapsed && "lg:justify-center lg:px-2"
              )}
            >
              <div className="relative shrink-0">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1E3A5F] via-[#27496d] to-[#10273f] text-white shadow-lg shadow-[#1E3A5F]/30 transition-transform duration-300 hover:scale-105">
                  <Store size={22} />
                </div>

                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-[#D4A017] to-orange-500 shadow-lg">
                  <Sparkles size={10} className="text-white" />
                </span>
              </div>

              <div
                className={cn(
                  "overflow-hidden transition-all duration-300",
                  isCollapsed ? "lg:w-0 lg:opacity-0" : "w-auto opacity-100"
                )}
              >
                <h1 className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-lg font-bold text-transparent dark:from-white dark:to-slate-300">
                  Don Vidal
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Gestión inteligente
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="ml-auto rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Tarjeta informativa */}
          {!isCollapsed && (
            <div className="p-4">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1E3A5F] via-[#27496d] to-[#1E3A5F] p-4 text-white shadow-[0_16px_40px_rgba(30,58,95,0.24)]">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0wIDBoNDB2NDBIMHoiLz48cGF0aCBkPSJNMjAgMjBjMTEuMDQ2IDAgMjAtOC45NTQgMjAtMjBIMGMwIDExLjA0NiA4Ljk1NCAyMCAyMCAyMHoiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjAzIi8+PC9nPjwvc3ZnPg==')] opacity-40" />
                <p className="relative text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
                  Panel administrativo
                </p>
                <h3 className="relative mt-1 text-sm font-semibold leading-5">
                  Gestión integral de panadería con control visual y operativo
                </h3>
              </div>
            </div>
          )}

          {/* Navegación */}
          <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-2">
            <div className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const hasChildren = Array.isArray(item.children);
                const groupActive = hasChildren ? isChildActive(item.children) : false;

                if (!hasChildren) {
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      title={isCollapsed ? item.label : ""}
                      onClick={onClose}
                      className={({ isActive }) =>
                        cn(
                          "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300",
                          isCollapsed && "lg:justify-center lg:px-2",
                          isActive
                            ? "bg-gradient-to-r from-[#1E3A5F] via-[#27496d] to-[#1E3A5F] text-white shadow-[0_12px_30px_rgba(30,58,95,0.28)]"
                            : "text-slate-700 hover:-translate-y-[1px] hover:bg-[#F4E6B2]/45 hover:text-[#1E3A5F] dark:text-slate-300 dark:hover:bg-slate-800/50 dark:hover:text-white"
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <div
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all duration-300",
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-slate-100 text-slate-600 group-hover:bg-white group-hover:text-[#1E3A5F] dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-slate-700 dark:group-hover:text-white"
                            )}
                          >
                            <Icon size={18} />
                          </div>

                          <span
                            className={cn(
                              "overflow-hidden whitespace-nowrap transition-all duration-300",
                              isCollapsed ? "lg:hidden" : "block"
                            )}
                          >
                            {item.label}
                          </span>

                          {!isCollapsed && item.badge && (
                            <span className="ml-auto rounded-full bg-gradient-to-r from-[#D4A017] to-orange-500 px-2 py-0.5 text-[10px] font-bold text-white">
                              {item.badge}
                            </span>
                          )}

                          {!isCollapsed && isActive && !item.badge && (
                            <span className="ml-auto h-2.5 w-2.5 rounded-full bg-[#D4A017] animate-pulse" />
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                }

                return (
                  <div key={item.label}>
                    <button
                      type="button"
                      onClick={() => toggleGroup(item.label)}
                      className={cn(
                        "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-300",
                        isCollapsed && "lg:justify-center lg:px-2",
                        groupActive
                          ? "bg-[#EEF4FF] text-[#1E3A5F] dark:bg-emerald-500/10 dark:text-emerald-400"
                          : "text-slate-700 hover:bg-[#F4E6B2]/35 dark:text-slate-300 dark:hover:bg-slate-800/50"
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all duration-300",
                          groupActive
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400"
                            : "bg-slate-100 text-slate-700 group-hover:bg-white group-hover:text-[#1E3A5F] dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-slate-700 dark:group-hover:text-white"
                        )}
                      >
                        <Icon size={18} />
                      </div>

                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">{item.label}</span>
                          <div className="transition-transform duration-300">
                            {openGroups[item.label] ? (
                              <ChevronDown size={16} />
                            ) : (
                              <ChevronRight size={16} />
                            )}
                          </div>
                        </>
                      )}
                    </button>

                    {!isCollapsed && (
                      <div
                        className={cn(
                          "overflow-hidden transition-all duration-300",
                          openGroups[item.label]
                            ? "max-h-96 opacity-100"
                            : "max-h-0 opacity-0"
                        )}
                      >
                        <div className="ml-4 mt-1 space-y-1 border-l-2 border-slate-200 pl-4 dark:border-slate-700">
                          {item.children.map((child) => {
                            const ChildIcon = child.icon;

                            return (
                              <NavLink
                                key={child.path}
                                to={child.path}
                                onClick={onClose}
                                className={({ isActive }) =>
                                  cn(
                                    "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all duration-200",
                                    isActive
                                      ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md"
                                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                  )
                                }
                              >
                                {({ isActive }) => (
                                  <>
                                    <div
                                      className={cn(
                                        "flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-300",
                                        isActive
                                          ? "bg-white/15 text-white"
                                          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300"
                                      )}
                                    >
                                      <ChildIcon size={16} />
                                    </div>
                                    <span>{child.label}</span>
                                  </>
                                )}
                              </NavLink>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </nav>

          {/* Botón colapsar */}
          <div className="hidden border-t border-slate-200/50 p-3 dark:border-slate-800/50 lg:block">
            <button
              type="button"
              onClick={onToggleCollapse}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 transition-all hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
                isCollapsed && "justify-center"
              )}
            >
              {isCollapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
              {!isCollapsed && <span>Colapsar menú</span>}
            </button>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-200/50 p-3 dark:border-slate-800/50">
            <NavLink
              to="/configuracion"
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  isCollapsed && "lg:justify-center",
                  isActive
                    ? "bg-[#EEF4FF] text-[#1E3A5F] dark:bg-slate-800 dark:text-white"
                    : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                )
              }
            >
              <Settings size={18} />
              {!isCollapsed && <span>Configuración</span>}
            </NavLink>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;