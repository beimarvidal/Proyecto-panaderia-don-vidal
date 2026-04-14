import {
  LayoutDashboard,
  Users,
  UserRound,
  Truck,
  Wheat,
  Package,
  ShoppingCart,
  BookOpen,
  Factory,
  BadgeDollarSign,
  Bell,
  FileBarChart2,
  TrendingUp,
  Boxes,
  RefreshCcw,
} from "lucide-react";

export const menuItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },

  {
    label: "Gestión",
    icon: Users,
    children: [
      { label: "Usuarios", path: "/users", icon: Users },
      { label: "Clientes", path: "/clients", icon: UserRound },
      { label: "Proveedores", path: "/suppliers", icon: Truck },
    ],
  },

  {
    label: "Inventario",
    icon: Boxes,
    children: [
      { label: "Materia Prima", path: "/raw-materials", icon: Wheat },
      { label: "Inventario", path: "/inventory", icon: Boxes },
      { label: "Movimientos", path: "/inventory-movements", icon: RefreshCcw },
      { label: "Productos", path: "/products", icon: Package },
      { label: "Compras", path: "/purchases", icon: ShoppingCart },
    ],
  },

  {
    label: "Producción y Ventas",
    icon: Factory,
    children: [
      { label: "Recetas", path: "/recipes", icon: BookOpen },
      { label: "Producción", path: "/production", icon: Factory },
      { label: "Ventas", path: "/sales", icon: BadgeDollarSign },
    ],
  },

  {
    label: "Inteligencia",
    icon: TrendingUp,
    children: [
      { label: "Alertas", path: "/alerts", icon: Bell },
      { label: "Reportes", path: "/reports", icon: FileBarChart2 },
      { label: "Predicción", path: "/predictions", icon: TrendingUp },
    ],
  },
];