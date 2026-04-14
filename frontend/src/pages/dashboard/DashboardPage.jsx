import {
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  Calendar,
  ArrowRight,
} from "lucide-react";

import AppLayout from "../../components/layout/AppLayout";
import KPICard from "../../components/dashboard/KPICard";
import HeroPanel from "../../components/dashboard/HeroPanel";
import ProductionProgress from "../../components/dashboard/ProductionProgress";
import RecentActivity from "../../components/dashboard/RecentActivity";
import TopProducts from "../../components/dashboard/TopProducts";
import QuickActions from "../../components/dashboard/QuickActions";
import SalesChart from "../../components/dashboard/SalesChart";

// Mock data para KPIs
const kpiData = [
  {
    title: "Ventas del Día",
    value: "Bs. 12,450",
    subtitle: "148 transacciones",
    change: "+23%",
    changeType: "up",
    icon: DollarSign,
    color: "emerald",
    chartData: [45, 52, 38, 65, 48, 72, 58, 80],
  },
  {
    title: "Producción",
    value: "1,240 und",
    subtitle: "82.6% de la meta",
    change: "+12%",
    changeType: "up",
    icon: Package,
    color: "blue",
    chartData: [30, 45, 55, 40, 65, 50, 70, 60],
  },
  {
    title: "Pedidos Pendientes",
    value: "23",
    subtitle: "5 urgentes",
    change: "-8%",
    changeType: "down",
    icon: ShoppingCart,
    color: "amber",
    chartData: [60, 55, 48, 52, 45, 38, 42, 35],
  },
  {
    title: "Clientes Hoy",
    value: "89",
    subtitle: "12 nuevos",
    change: "+5%",
    changeType: "up",
    icon: Users,
    color: "purple",
    chartData: [25, 35, 28, 42, 38, 55, 48, 62],
  },
];

function DashboardPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              Dashboard
            </h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">
              Resumen general del sistema de gestión de panadería
            </p>
          </div>

          <button className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition-all hover:bg-slate-50 hover:shadow-md dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700">
            <Calendar size={16} />
            <span>Ver resumen diario</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiData.map((kpi, index) => (
            <KPICard key={kpi.title} {...kpi} delay={index * 100} />
          ))}
        </div>

        {/* Hero principal */}
        <HeroPanel />

        {/* Gráficos */}
        <div className="grid gap-6 xl:grid-cols-2">
          <SalesChart />
          <ProductionProgress />
        </div>

        {/* Sección inferior */}
        <div className="grid gap-6 xl:grid-cols-3">
          <RecentActivity />
          <TopProducts />
          <QuickActions />
        </div>
      </div>
    </AppLayout>
  );
}

export default DashboardPage;