import {
  BadgeDollarSign,
  Bell,
  Box,
  ClipboardList,
  Factory,
  Package,
  ShoppingCart,
  TrendingUp,
  TriangleAlert,
  Users,
  Wheat,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
  Clock3,
  Store,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import AppLayout from "../../components/layout/AppLayout";
import PageHeader from "../../components/common/PageHeader";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import StatCard from "../../components/common/StatCard";
import SectionTitle from "../../components/common/SectionTitle";
import Badge from "../../components/common/Badge";

import SalesLineChart from "../../components/dashboard/SalesLineChart";
import TopProductsBarChart from "../../components/dashboard/TopProductsBarChart";
import SalesPieChart from "../../components/dashboard/SalesPieChart";

const summaryCards = [
  {
    title: "Ventas de hoy",
    value: "Bs 2,480",
    subtitle: "+12% respecto a ayer",
    icon: BadgeDollarSign,
    iconClassName: "bg-emerald-100 text-emerald-700",
    valueClassName: "text-emerald-700",
    trend: "up",
  },
  {
    title: "Producción diaria",
    value: "1,240 unidades",
    subtitle: "Meta: 1,500 unidades",
    icon: Factory,
    iconClassName: "bg-blue-100 text-blue-700",
    valueClassName: "text-blue-700",
    trend: "up",
  },
  {
    title: "Stock bajo",
    value: "6 insumos",
    subtitle: "Requieren reposición",
    icon: TriangleAlert,
    iconClassName: "bg-red-100 text-red-700",
    valueClassName: "text-red-700",
    trend: "down",
  },
  {
    title: "Predicción de mañana",
    value: "1,650 unidades",
    subtitle: "Alta demanda estimada",
    icon: TrendingUp,
    iconClassName: "bg-violet-100 text-violet-700",
    valueClassName: "text-violet-700",
    trend: "up",
  },
];

const quickAccess = [
  {
    title: "Usuarios",
    description: "Administra accesos y roles",
    icon: Users,
    path: "/users",
  },
  {
    title: "Clientes",
    description: "Gestiona clientes frecuentes",
    icon: Store,
    path: "/clients",
  },
  {
    title: "Materia Prima",
    description: "Controla stock e insumos",
    icon: Wheat,
    path: "/raw-materials",
  },
  {
    title: "Productos",
    description: "Catálogo y disponibilidad",
    icon: Box,
    path: "/products",
  },
  {
    title: "Compras",
    description: "Abastecimiento y proveedores",
    icon: ShoppingCart,
    path: "/purchases",
  },
  {
    title: "Producción",
    description: "Lotes y cantidades producidas",
    icon: Factory,
    path: "/production",
  },
  {
    title: "Ventas",
    description: "Control comercial diario",
    icon: BadgeDollarSign,
    path: "/sales",
  },
  {
    title: "Predicción",
    description: "Demanda estimada con ML",
    icon: TrendingUp,
    path: "/predictions",
  },
];

const recentActivity = [
  {
    title: "Nueva venta registrada",
    description: "VTA-001 · Pan Marraqueta · Bs 60",
    time: "Hace 10 min",
  },
  {
    title: "Producción completada",
    description: "LOT-002 · Pan Integral · 210 unidades",
    time: "Hace 25 min",
  },
  {
    title: "Compra registrada",
    description: "FAC-00126 · Insumos Panaderos SRL",
    time: "Hace 1 hora",
  },
  {
    title: "Alerta generada",
    description: "Stock bajo de levadura",
    time: "Hace 2 horas",
  },
];

const alerts = [
  {
    title: "Stock bajo de levadura",
    priority: "Alta",
    detail: "Quedan 12 Kg, mínimo requerido 20 Kg.",
  },
  {
    title: "Producción pendiente",
    priority: "Media",
    detail: "El lote LOT-003 aún no fue iniciado.",
  },
  {
    title: "Venta a crédito pendiente",
    priority: "Media",
    detail: "VTA-003 sigue pendiente de cobro.",
  },
];

function SummaryCard({ item }) {
  const isUp = item.trend === "up";

  return (
    <div className="relative">
      <StatCard
        title={item.title}
        value={item.value}
        subtitle={item.subtitle}
        icon={item.icon}
        iconClassName={item.iconClassName}
        valueClassName={item.valueClassName}
      />

      <div className="absolute right-5 top-24">
        <Badge
          variant={isUp ? "success" : "danger"}
          icon={isUp ? ArrowUpRight : ArrowDownRight}
        >
          {isUp ? "En alza" : "Atención"}
        </Badge>
      </div>
    </div>
  );
}

function QuickAccessCard({ item, onNavigate }) {
  const Icon = item.icon;

  return (
    <Card className="transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-[#1E3A5F]">{item.title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            {item.description}
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4E6B2] text-[#1E3A5F]">
          <Icon size={22} />
        </div>
      </div>

      <div className="mt-5">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => onNavigate(item.path)}
        >
          Abrir módulo
        </Button>
      </div>
    </Card>
  );
}

function DashboardPage() {
  const navigate = useNavigate();

  return (
    <AppLayout>
      <PageHeader
        title="Dashboard"
        subtitle="Resumen general del sistema de gestión de panadería"
        action={
          <Button className="gap-2">
            <CalendarDays size={18} />
            Ver resumen diario
          </Button>
        }
      />

      <div className="mb-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-[28px] bg-gradient-to-r from-[#1E3A5F] via-[#27496d] to-[#1E3A5F] p-8 text-white shadow-xl">
          <p className="text-sm uppercase tracking-widest text-white/80">
            Panel principal
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
            Bienvenido al sistema inteligente de Don Vidal
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">
            Controla producción, ventas, inventario, compras y predicción de
            demanda desde un solo lugar, con una interfaz clara y adaptable a
            cualquier pantalla.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => navigate("/sales")}>
              Registrar venta
            </Button>
            <Button
              variant="outline"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              onClick={() => navigate("/production")}
            >
              Ver producción
            </Button>
          </div>
        </div>

        <Card className="bg-white">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <TrendingUp size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1E3A5F]">
                Predicción destacada
              </h3>
              <p className="text-sm text-slate-500">Demanda estimada para mañana</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <p className="text-sm text-slate-500">Producto principal</p>
              <h4 className="text-xl font-bold text-slate-800">
                Pan Marraqueta
              </h4>
            </div>

            <div>
              <p className="text-sm text-slate-500">Demanda estimada</p>
              <h4 className="text-2xl font-bold text-[#1E3A5F]">
                1,450 unidades
              </h4>
            </div>

            <Badge variant="success">Confianza alta</Badge>

            <p className="text-sm leading-6 text-slate-600">
              Recomendación: aumentar producción en el turno de la mañana por
              alta rotación esperada.
            </p>
          </div>
        </Card>
      </div>

      <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((item) => (
          <SummaryCard key={item.title} item={item} />
        ))}
      </div>

      <div className="mb-8 grid gap-6 xl:grid-cols-2">
        <SalesLineChart />
        <TopProductsBarChart />
      </div>

      <div className="mb-8 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <SalesPieChart />

        <Card>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-[#1E3A5F]">
                Alertas prioritarias
              </h3>
              <p className="text-sm text-slate-500">
                Situaciones que requieren atención
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-100 text-red-700">
              <Bell size={20} />
            </div>
          </div>

          <div className="space-y-4">
            {alerts.map((alert, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-semibold text-slate-800">{alert.title}</h4>
                  <Badge variant={alert.priority === "Alta" ? "danger" : "warning"}>
                    {alert.priority}
                  </Badge>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {alert.detail}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mb-8">
        <SectionTitle
          title="Accesos rápidos"
          subtitle="Ingresa rápidamente a los módulos principales del sistema"
        />

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {quickAccess.map((item) => (
            <QuickAccessCard
              key={item.title}
              item={item}
              onNavigate={navigate}
            />
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-[#1E3A5F]">
                Actividad reciente
              </h3>
              <p className="text-sm text-slate-500">
                Últimos movimientos registrados en el sistema
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-[#1E3A5F]">
              <Clock3 size={20} />
            </div>
          </div>

          <div className="space-y-4">
            {recentActivity.map((item, index) => (
              <div
                key={index}
                className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-800">{item.title}</h4>
                  <p className="mt-1 text-sm text-slate-500">
                    {item.description}
                  </p>
                </div>
                <span className="whitespace-nowrap text-xs font-medium text-slate-400">
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid gap-6">
          <Card>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                <ClipboardList size={22} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#1E3A5F]">
                  Compras recientes
                </h3>
                <p className="text-sm text-slate-500">Abastecimiento semanal</p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-2xl bg-slate-50 p-3">
                <p className="font-medium text-slate-800">
                  Distribuidora La Estrella
                </p>
                <p className="text-sm text-slate-500">Bs 850.50 · FAC-00125</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3">
                <p className="font-medium text-slate-800">
                  Insumos Panaderos SRL
                </p>
                <p className="text-sm text-slate-500">Bs 420.00 · FAC-00126</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Wheat size={22} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#1E3A5F]">
                  Inventario crítico
                </h3>
                <p className="text-sm text-slate-500">Insumos por reponer</p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-2xl bg-red-50 p-3">
                <p className="font-medium text-slate-800">Levadura</p>
                <p className="text-sm text-red-700">12 Kg · mínimo 20 Kg</p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-3">
                <p className="font-medium text-slate-800">Manteca</p>
                <p className="text-sm text-amber-700">8 Kg · mínimo 15 Kg</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Package size={22} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#1E3A5F]">
                  Productos top
                </h3>
                <p className="text-sm text-slate-500">Más vendidos del día</p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-2xl bg-slate-50 p-3">
                <p className="font-medium text-slate-800">Pan Marraqueta</p>
                <p className="text-sm text-slate-500">520 unidades vendidas</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3">
                <p className="font-medium text-slate-800">Pan Integral</p>
                <p className="text-sm text-slate-500">180 unidades vendidas</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

export default DashboardPage;