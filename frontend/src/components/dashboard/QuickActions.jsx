import { 
  Plus, 
  ShoppingCart, 
  Package, 
  FileText, 
  Users, 
  Settings, 
  Zap,
  ArrowRight,
  ChefHat,
  Truck
} from "lucide-react";

const actions = [
  {
    id: 1,
    label: "Nueva Venta",
    description: "Registrar venta rápida",
    icon: ShoppingCart,
    color: "from-emerald-500 to-teal-600",
    shadow: "shadow-emerald-500/25",
    href: "/ventas/nueva",
  },
  {
    id: 2,
    label: "Producción",
    description: "Iniciar nuevo lote",
    icon: ChefHat,
    color: "from-blue-500 to-indigo-600",
    shadow: "shadow-blue-500/25",
    href: "/produccion/nuevo",
  },
  {
    id: 3,
    label: "Inventario",
    description: "Actualizar stock",
    icon: Package,
    color: "from-purple-500 to-pink-600",
    shadow: "shadow-purple-500/25",
    href: "/inventario",
  },
  {
    id: 4,
    label: "Proveedor",
    description: "Registrar pedido",
    icon: Truck,
    color: "from-amber-500 to-orange-600",
    shadow: "shadow-amber-500/25",
    href: "/proveedores/pedido",
  },
];

const quickLinks = [
  { label: "Reportes", icon: FileText, href: "/reportes" },
  { label: "Clientes", icon: Users, href: "/clientes" },
  { label: "Configuración", icon: Settings, href: "/configuracion" },
];

function QuickActions() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/50 bg-white/80 backdrop-blur-sm dark:border-slate-800/50 dark:bg-slate-900/80">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/50 p-5 dark:border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/25">
            <Zap size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Acciones Rápidas
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Atajos del sistema
            </p>
          </div>
        </div>
      </div>

      {/* Main actions grid */}
      <div className="grid grid-cols-2 gap-3 p-4">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <a
              key={action.id}
              href={action.href}
              className="group relative overflow-hidden rounded-xl border border-slate-200/50 bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-700/50 dark:bg-slate-800/50 dark:hover:bg-slate-800"
            >
              {/* Glow effect on hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 transition-opacity duration-300 group-hover:opacity-5`} />
              
              <div className="relative">
                <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${action.color} text-white shadow-lg ${action.shadow} transition-transform duration-300 group-hover:scale-110`}>
                  <Icon size={20} />
                </div>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {action.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {action.description}
                </p>
              </div>

              {/* Arrow indicator */}
              <div className="absolute right-3 top-3 opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-2">
                <ArrowRight size={14} className="text-slate-400" />
              </div>
            </a>
          );
        })}
      </div>

      {/* Divider */}
      <div className="px-4">
        <div className="h-px bg-slate-200/50 dark:bg-slate-800/50" />
      </div>

      {/* Quick links */}
      <div className="p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Accesos directos
        </p>
        <div className="flex flex-wrap gap-2">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <a
                key={link.label}
                href={link.href}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                <Icon size={14} />
                <span>{link.label}</span>
              </a>
            );
          })}
        </div>
      </div>

      {/* Add new action button */}
      <div className="border-t border-slate-200/50 p-4 dark:border-slate-800/50">
        <button className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 py-3 text-sm font-medium text-slate-500 transition-all hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-emerald-500 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400">
          <Plus size={16} />
          <span>Añadir acceso rápido</span>
        </button>
      </div>
    </div>
  );
}

export default QuickActions;
