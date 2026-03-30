import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const productsData = [
  { name: "Marraqueta", cantidad: 320 },
  { name: "Hallulla", cantidad: 280 },
  { name: "Integral", cantidad: 190 },
  { name: "Molde", cantidad: 150 },
  { name: "Croissant", cantidad: 120 },
];

function TopProductsBarChart() {
  return (
    <div className="min-w-0 rounded-[28px] bg-white p-6 shadow-lg ring-1 ring-slate-200">
      <div className="mb-5">
        <h3 className="text-xl font-bold text-[#1E3A5F]">
          Productos más vendidos
        </h3>
        <p className="text-sm text-slate-500">
          Rendimiento de ventas por producto
        </p>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={productsData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar
              dataKey="cantidad"
              fill="#D4A017"
              radius={[8, 8, 0, 0]}
              name="Cantidad"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default TopProductsBarChart;