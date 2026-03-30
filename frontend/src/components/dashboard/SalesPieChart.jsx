import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

const pieData = [
  { name: "Marraqueta", value: 45 },
  { name: "Integral", value: 18 },
  { name: "Hallulla", value: 20 },
  { name: "Molde", value: 10 },
  { name: "Otros", value: 7 },
];

const COLORS = ["#1E3A5F", "#27496d", "#D4A017", "#4F46E5", "#16A34A"];

function SalesPieChart() {
  return (
    <div className="min-w-0 rounded-[28px] bg-white p-6 shadow-lg ring-1 ring-slate-200">
      <div className="mb-5">
        <h3 className="text-xl font-bold text-[#1E3A5F]">
          Distribución de ventas
        </h3>
        <p className="text-sm text-slate-500">
          Participación por tipo de producto
        </p>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              innerRadius={70}
              outerRadius={110}
              paddingAngle={4}
            >
              {pieData.map((entry, index) => (
                <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default SalesPieChart;