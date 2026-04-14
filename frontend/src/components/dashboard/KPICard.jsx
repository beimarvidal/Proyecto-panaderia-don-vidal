import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const gradients = {
  emerald: {
    bg: "from-emerald-500 to-teal-600",
    light: "from-emerald-50 to-teal-50 dark:from-emerald-500/10 dark:to-teal-500/10",
    shadow: "shadow-emerald-500/20",
    text: "text-emerald-600 dark:text-emerald-400",
    bar: "bg-emerald-500",
  },
  blue: {
    bg: "from-blue-500 to-indigo-600",
    light: "from-blue-50 to-indigo-50 dark:from-blue-500/10 dark:to-indigo-500/10",
    shadow: "shadow-blue-500/20",
    text: "text-blue-600 dark:text-blue-400",
    bar: "bg-blue-500",
  },
  amber: {
    bg: "from-amber-500 to-orange-600",
    light: "from-amber-50 to-orange-50 dark:from-amber-500/10 dark:to-orange-500/10",
    shadow: "shadow-amber-500/20",
    text: "text-amber-600 dark:text-amber-400",
    bar: "bg-amber-500",
  },
  purple: {
    bg: "from-purple-500 to-pink-600",
    light: "from-purple-50 to-pink-50 dark:from-purple-500/10 dark:to-pink-500/10",
    shadow: "shadow-purple-500/20",
    text: "text-purple-600 dark:text-purple-400",
    bar: "bg-purple-500",
  },
  rose: {
    bg: "from-rose-500 to-red-600",
    light: "from-rose-50 to-red-50 dark:from-rose-500/10 dark:to-red-500/10",
    shadow: "shadow-rose-500/20",
    text: "text-rose-600 dark:text-rose-400",
    bar: "bg-rose-500",
  },
};

function KPICard({
  title,
  value,
  subtitle,
  change,
  changeType = "neutral",
  icon: Icon,
  color = "emerald",
  chartData = [],
  delay = 0,
}) {
  const colorSet = gradients[color] || gradients.emerald;
  const maxValue = Math.max(...chartData, 1);

  const ChangeIcon = changeType === "up" ? TrendingUp : changeType === "down" ? TrendingDown : Minus;
  const changeColor = changeType === "up" 
    ? "text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10" 
    : changeType === "down" 
    ? "text-rose-500 bg-rose-50 dark:bg-rose-500/10" 
    : "text-slate-500 bg-slate-100 dark:bg-slate-700";

  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-slate-200/50 bg-white/80 p-5 shadow-sm backdrop-blur-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800/50 dark:bg-slate-900/80"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Efecto de brillo en hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colorSet.light} opacity-0 transition-opacity duration-500 group-hover:opacity-100`} />
      
      {/* Línea de acento superior */}
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${colorSet.bg}`} />

      <div className="relative">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {title}
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white">
                {value}
              </h3>
              {change && (
                <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${changeColor}`}>
                  <ChangeIcon size={12} />
                  {change}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                {subtitle}
              </p>
            )}
          </div>

          {/* Icono */}
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${colorSet.bg} text-white shadow-lg ${colorSet.shadow} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
            <Icon size={22} />
          </div>
        </div>

        {/* Mini gráfico de barras */}
        {chartData.length > 0 && (
          <div className="mt-4 flex items-end gap-1 h-10">
            {chartData.map((val, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t transition-all duration-300 ${colorSet.bar} opacity-60 group-hover:opacity-100`}
                style={{
                  height: `${(val / maxValue) * 100}%`,
                  minHeight: "4px",
                  transitionDelay: `${i * 50}ms`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default KPICard;
