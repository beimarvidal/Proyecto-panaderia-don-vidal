import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const salesData = [
  { name: "Lun", ventas: 1200, produccion: 1400 },
  { name: "Mar", ventas: 980, produccion: 1200 },
  { name: "Mié", ventas: 1500, produccion: 1600 },
  { name: "Jue", ventas: 1300, produccion: 1450 },
  { name: "Vie", ventas: 1800, produccion: 1900 },
  { name: "Sáb", ventas: 2100, produccion: 2300 },
  { name: "Dom", ventas: 1600, produccion: 1750 },
];

function SalesLineChart() {
  return (
    <div className="min-w-0 rounded-[28px] bg-white p-6 shadow-lg ring-1 ring-slate-200">
      <div className="mb-5">
        <h3 className="text-xl font-bold text-[#1E3A5F]">
          Ventas vs Producción semanal
        </h3>
        <p className="text-sm text-slate-500">
          Comparación del comportamiento semanal
        </p>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={salesData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="ventas"
              stroke="#1E3A5F"
              strokeWidth={3}
              name="Ventas"
            />
            <Line
              type="monotone"
              dataKey="produccion"
              stroke="#D4A017"
              strokeWidth={3}
              name="Producción"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default SalesLineChart;