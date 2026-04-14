import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { TrendingUp, Calendar, ChevronDown } from "lucide-react";

const weeklyData = [
  { name: "Lun", ventas: 4200, meta: 4000 },
  { name: "Mar", ventas: 3800, meta: 4000 },
  { name: "Mié", ventas: 5100, meta: 4000 },
  { name: "Jue", ventas: 4600, meta: 4000 },
  { name: "Vie", ventas: 5800, meta: 4000 },
  { name: "Sáb", ventas: 7200, meta: 4000 },
  { name: "Dom", ventas: 3200, meta: 4000 },
];

const monthlyData = [
  { name: "Sem 1", ventas: 28500, meta: 25000 },
  { name: "Sem 2", ventas: 32100, meta: 25000 },
  { name: "Sem 3", ventas: 27800, meta: 25000 },
  { name: "Sem 4", ventas: 35600, meta: 25000 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-sm dark:border-slate-700 dark:bg-slate-800/95">
        <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2">
            <div 
              className="h-2 w-2 rounded-full" 
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm text-slate-600 dark:text-slate-300">
              {entry.name}: <span className="font-semibold">Bs. {entry.value.toLocaleString()}</span>
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

function SalesChart() {
  const [period, setPeriod] = useState("weekly");
  const [showPeriodMenu, setShowPeriodMenu] = useState(false);

  const data = period === "weekly" ? weeklyData : monthlyData;
  const totalSales = data.reduce((acc, d) => acc + d.ventas, 0);
  const totalMeta = data.reduce((acc, d) => acc + d.meta, 0);
  const percentage = Math.round((totalSales / totalMeta) * 100);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/50 bg-white/80 backdrop-blur-sm dark:border-slate-800/50 dark:bg-slate-900/80">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200/50 p-5 dark:border-slate-800/50 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25">
            <TrendingUp size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Ventas Totales
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Resumen de ingresos
            </p>
          </div>
        </div>

        {/* Period selector */}
        <div className="relative">
          <button
            onClick={() => setShowPeriodMenu(!showPeriodMenu)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600"
          >
            <Calendar size={14} />
            <span>{period === "weekly" ? "Esta semana" : "Este mes"}</span>
            <ChevronDown size={14} className={`transition-transform ${showPeriodMenu ? "rotate-180" : ""}`} />
          </button>

          {showPeriodMenu && (
            <div className="absolute right-0 top-full z-10 mt-2 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800">
              <button
                onClick={() => { setPeriod("weekly"); setShowPeriodMenu(false); }}
                className={`flex w-full items-center px-4 py-2.5 text-sm transition-colors ${
                  period === "weekly" 
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" 
                    : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                Esta semana
              </button>
              <button
                onClick={() => { setPeriod("monthly"); setShowPeriodMenu(false); }}
                className={`flex w-full items-center px-4 py-2.5 text-sm transition-colors ${
                  period === "monthly" 
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" 
                    : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                Este mes
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 divide-x divide-slate-200/50 dark:divide-slate-800/50">
        <div className="p-4 text-center">
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            Bs. {totalSales.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Total ventas</p>
        </div>
        <div className="p-4 text-center">
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            Bs. {totalMeta.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Meta</p>
        </div>
        <div className="p-4 text-center">
          <p className={`text-2xl font-bold ${percentage >= 100 ? "text-emerald-500" : "text-amber-500"}`}>
            {percentage}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Cumplimiento</p>
        </div>
      </div>

      {/* Chart */}
      <div className="p-5">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorMeta" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-slate-700" />
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                className="text-slate-500 dark:text-slate-400"
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                className="text-slate-500 dark:text-slate-400"
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="meta"
                name="Meta"
                stroke="#6366f1"
                strokeWidth={2}
                strokeDasharray="5 5"
                fillOpacity={1}
                fill="url(#colorMeta)"
              />
              <Area
                type="monotone"
                dataKey="ventas"
                name="Ventas"
                stroke="#10b981"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorVentas)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 border-t border-slate-200/50 p-4 dark:border-slate-800/50">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-emerald-500" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Ventas</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-indigo-500" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Meta</span>
        </div>
      </div>
    </div>
  );
}

export default SalesChart;
