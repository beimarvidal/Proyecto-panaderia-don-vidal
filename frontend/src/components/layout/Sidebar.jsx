import { NavLink } from "react-router-dom";
import { Store, X } from "lucide-react";
import { menuItems } from "../../routes/menuConfig";
import { cn } from "../../utils/cn";

function Sidebar({ isOpen, isCollapsed, onClose }) {
  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-30 bg-black/40 transition-opacity duration-300 md:hidden",
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
      />

      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-full border-r border-slate-200 bg-white overflow-y-auto transition-all duration-300 ease-in-out dark:border-slate-800 dark:bg-slate-900 md:static md:translate-x-0 md:shadow-none shrink-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "md:w-20" : "md:w-72",
          "w-72"
        )}
      >
        <div
          className={cn(
            "flex h-20 items-center border-b border-slate-100 transition-all duration-300 dark:border-slate-800",
            isCollapsed ? "justify-center px-2 md:px-2" : "px-6"
          )}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1E3A5F] text-white shadow-sm shrink-0 transition-transform duration-300 hover:scale-105">
              <Store size={22} />
            </div>

            <div
              className={cn(
                "overflow-hidden whitespace-nowrap transition-all duration-300",
                isCollapsed
                  ? "max-w-[160px] opacity-100 md:max-w-0 md:opacity-0"
                  : "max-w-[160px] opacity-100"
              )}
            >
              <p className="text-lg font-bold text-[#1E3A5F] dark:text-slate-100">
                Don Vidal
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Sistema web
              </p>
            </div>
          </div>

          <button
            className="ml-auto rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 md:hidden"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <nav
          className={cn(
            "py-5 transition-all duration-300",
            isCollapsed ? "px-2 space-y-2" : "px-4 space-y-2"
          )}
        >
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={isCollapsed ? item.label : ""}
                className={({ isActive }) =>
                  cn(
                    "group relative rounded-2xl text-sm font-medium transition-all duration-300",
                    isCollapsed
                      ? "flex items-center gap-3 px-4 py-3 md:h-14 md:justify-center md:px-2"
                      : "flex items-center gap-3 px-4 py-3",
                    isActive
                      ? "bg-[#1E3A5F] text-white shadow-md"
                      : "text-slate-700 hover:bg-[#F4E6B2]/40 hover:text-[#1E3A5F] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                  )
                }
                onClick={onClose}
              >
                <Icon
                  size={20}
                  className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                />

                <span
                  className={cn(
                    "whitespace-nowrap overflow-hidden transition-all duration-300",
                    isCollapsed
                      ? "max-w-[160px] opacity-100 md:max-w-0 md:opacity-0"
                      : "max-w-[160px] opacity-100"
                  )}
                >
                  {item.label}
                </span>

                {isCollapsed && (
                  <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:opacity-100 md:block dark:bg-slate-700">
                    {item.label}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;