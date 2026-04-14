import { Clock, Target, TrendingUp, AlertCircle } from "lucide-react";

function ProductionProgress() {
  const hourlyData = [
    { hour: "6am", produced: 120, target: 150 },
    { hour: "7am", produced: 145, target: 150 },
    { hour: "8am", produced: 160, target: 150 },
    { hour: "9am", produced: 140, target: 150 },
    { hour: "10am", produced: 155, target: 150 },
    { hour: "11am", produced: 170, target: 150 },
    { hour: "12pm", produced: 130, target: 150 },
    { hour: "1pm", produced: 120, target: 150 },
  ];

  const totalProduced = hourlyData.reduce((acc, d) => acc + d.produced, 0);
  const totalTarget = hourlyData.reduce((acc, d) => acc + d.target, 0);
  const progress = Math.round((totalProduced / totalTarget) * 100);
  const maxValue = Math.max(...hourlyData.map((d) => Math.max(d.produced, d.target)));

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/50 bg-white/80 backdrop-blur-sm dark:border-slate-800/50 dark:bg-slate-900/80">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/50 p-5 dark:border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25">
            <Clock size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Progreso de Producción
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Hoy, {new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "short" })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
            progress >= 100 
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400" 
              : progress >= 80 
              ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400"
              : "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400"
          }`}>
            {progress}% completado
          </span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 divide-x divide-slate-200/50 dark:divide-slate-800/50">
        <div className="p-4 text-center">
          <div className="flex items-center justify-center gap-1 text-emerald-500">
            <TrendingUp size={14} />
          </div>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {totalProduced.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Producido</p>
        </div>
        <div className="p-4 text-center">
          <div className="flex items-center justify-center gap-1 text-blue-500">
            <Target size={14} />
          </div>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {totalTarget.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Meta</p>
        </div>
        <div className="p-4 text-center">
          <div className="flex items-center justify-center gap-1 text-amber-500">
            <AlertCircle size={14} />
          </div>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {(totalTarget - totalProduced).toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Pendiente</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-5 pb-2">
        <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className="relative h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-1000"
            style={{ width: `${Math.min(progress, 100)}%` }}
          >
            <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="p-5 pt-3">
        <div className="flex items-end justify-between gap-2 h-32">
          {hourlyData.map((data, i) => (
            <div key={i} className="group flex flex-1 flex-col items-center gap-1">
              <div className="relative flex w-full flex-col items-center gap-0.5" style={{ height: "100px" }}>
                {/* Target bar (background) */}
                <div
                  className="absolute bottom-0 w-full rounded-t bg-slate-200 dark:bg-slate-700 transition-all"
                  style={{ height: `${(data.target / maxValue) * 100}%` }}
                />
                {/* Produced bar */}
                <div
                  className={`absolute bottom-0 w-full rounded-t transition-all duration-500 ${
                    data.produced >= data.target 
                      ? "bg-gradient-to-t from-emerald-500 to-emerald-400" 
                      : "bg-gradient-to-t from-blue-500 to-blue-400"
                  }`}
                  style={{ 
                    height: `${(data.produced / maxValue) * 100}%`,
                    transitionDelay: `${i * 50}ms`
                  }}
                />
                
                {/* Tooltip */}
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 rounded-lg bg-slate-900 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 whitespace-nowrap z-10">
                  {data.produced} / {data.target}
                </div>
              </div>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {data.hour}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 border-t border-slate-200/50 p-4 dark:border-slate-800/50">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-400" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Producido</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-slate-300 dark:bg-slate-600" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Meta</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Superado</span>
        </div>
      </div>
    </div>
  );
}

export default ProductionProgress;
