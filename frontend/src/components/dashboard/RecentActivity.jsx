import { Activity, Package, ShoppingCart, AlertTriangle, CheckCircle2, Clock, ChefHat } from "lucide-react";

const activities = [
  {
    id: 1,
    type: "production",
    title: "Lote #2847 completado",
    description: "Pan francés - 250 unidades",
    time: "Hace 5 min",
    icon: ChefHat,
    status: "success",
  },
  {
    id: 2,
    type: "sale",
    title: "Nueva venta registrada",
    description: "Pedido #1923 - Bs. 450",
    time: "Hace 12 min",
    icon: ShoppingCart,
    status: "info",
  },
  {
    id: 3,
    type: "alert",
    title: "Stock bajo detectado",
    description: "Harina de trigo - 15kg restantes",
    time: "Hace 23 min",
    icon: AlertTriangle,
    status: "warning",
  },
  {
    id: 4,
    type: "inventory",
    title: "Inventario actualizado",
    description: "Ingreso de materias primas",
    time: "Hace 45 min",
    icon: Package,
    status: "neutral",
  },
  {
    id: 5,
    type: "production",
    title: "Meta diaria alcanzada",
    description: "Producción de croissants",
    time: "Hace 1 hora",
    icon: CheckCircle2,
    status: "success",
  },
];

const statusStyles = {
  success: {
    bg: "bg-emerald-100 dark:bg-emerald-500/20",
    text: "text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  warning: {
    bg: "bg-amber-100 dark:bg-amber-500/20",
    text: "text-amber-600 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  info: {
    bg: "bg-blue-100 dark:bg-blue-500/20",
    text: "text-blue-600 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  neutral: {
    bg: "bg-slate-100 dark:bg-slate-700",
    text: "text-slate-600 dark:text-slate-400",
    dot: "bg-slate-500",
  },
};

function RecentActivity() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/50 bg-white/80 backdrop-blur-sm dark:border-slate-800/50 dark:bg-slate-900/80">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/50 p-5 dark:border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-lg shadow-purple-500/25">
            <Activity size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Actividad Reciente
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Últimas actualizaciones
            </p>
          </div>
        </div>

        <button className="rounded-xl px-3 py-1.5 text-sm font-medium text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200">
          Ver todo
        </button>
      </div>

      {/* Activity list */}
      <div className="divide-y divide-slate-200/50 dark:divide-slate-800/50">
        {activities.map((activity, index) => {
          const Icon = activity.icon;
          const style = statusStyles[activity.status];

          return (
            <div
              key={activity.id}
              className="group flex items-start gap-4 p-4 transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Icon */}
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.bg} ${style.text} transition-transform group-hover:scale-110`}>
                <Icon size={18} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {activity.title}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {activity.description}
                    </p>
                  </div>
                  <span className={`h-2 w-2 shrink-0 rounded-full ${style.dot} mt-2`} />
                </div>
                <div className="mt-1 flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                  <Clock size={12} />
                  <span>{activity.time}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200/50 p-4 dark:border-slate-800/50">
        <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-2.5 text-sm font-medium text-slate-600 transition-all hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">
          <Activity size={14} />
          <span>Ver historial completo</span>
        </button>
      </div>
    </div>
  );
}

export default RecentActivity;
