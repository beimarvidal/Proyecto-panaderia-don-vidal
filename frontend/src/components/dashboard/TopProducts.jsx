import { Crown, TrendingUp, TrendingDown, Minus, Star, BarChart3 } from "lucide-react";

const products = [
  {
    id: 1,
    name: "Pan Francés",
    sales: 1250,
    revenue: "Bs. 3,125",
    trend: "up",
    change: "+15%",
    image: "🥖",
    rating: 4.9,
  },
  {
    id: 2,
    name: "Croissant",
    sales: 890,
    revenue: "Bs. 4,450",
    trend: "up",
    change: "+8%",
    image: "🥐",
    rating: 4.8,
  },
  {
    id: 3,
    name: "Empanada de Queso",
    sales: 756,
    revenue: "Bs. 2,268",
    trend: "down",
    change: "-3%",
    image: "🥟",
    rating: 4.7,
  },
  {
    id: 4,
    name: "Torta de Chocolate",
    sales: 234,
    revenue: "Bs. 5,850",
    trend: "up",
    change: "+22%",
    image: "🎂",
    rating: 4.9,
  },
  {
    id: 5,
    name: "Marraqueta",
    sales: 1890,
    revenue: "Bs. 2,835",
    trend: "neutral",
    change: "0%",
    image: "🍞",
    rating: 4.6,
  },
];

function TopProducts() {
  const TrendIcon = (trend) => {
    if (trend === "up") return TrendingUp;
    if (trend === "down") return TrendingDown;
    return Minus;
  };

  const trendColor = (trend) => {
    if (trend === "up") return "text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10";
    if (trend === "down") return "text-rose-500 bg-rose-50 dark:bg-rose-500/10";
    return "text-slate-500 bg-slate-100 dark:bg-slate-700";
  };

  const sortedProducts = [...products].sort((a, b) => b.sales - a.sales);
  const maxSales = Math.max(...products.map((p) => p.sales));

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/50 bg-white/80 backdrop-blur-sm dark:border-slate-800/50 dark:bg-slate-900/80">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/50 p-5 dark:border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/25">
            <Crown size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Productos Top
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Más vendidos hoy
            </p>
          </div>
        </div>

        <button className="rounded-xl px-3 py-1.5 text-sm font-medium text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200">
          Ver todo
        </button>
      </div>

      {/* Products list */}
      <div className="divide-y divide-slate-200/50 dark:divide-slate-800/50">
        {sortedProducts.map((product, index) => {
          const Icon = TrendIcon(product.trend);
          const colorClass = trendColor(product.trend);
          const barWidth = (product.sales / maxSales) * 100;

          return (
            <div
              key={product.id}
              className="group relative overflow-hidden p-4 transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
            >
              {/* Background progress bar */}
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-500/5 to-transparent transition-all duration-500 group-hover:from-amber-500/10"
                style={{ width: `${barWidth}%` }}
              />

              <div className="relative flex items-center gap-4">
                {/* Rank */}
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-bold ${
                  index === 0 
                    ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white" 
                    : index === 1 
                    ? "bg-gradient-to-br from-slate-300 to-slate-400 text-white"
                    : index === 2
                    ? "bg-gradient-to-br from-amber-600 to-amber-700 text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                }`}>
                  {index + 1}
                </div>

                {/* Product image/emoji */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-2xl dark:bg-slate-800">
                  {product.image}
                </div>

                {/* Product info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      {product.name}
                    </p>
                    {index === 0 && (
                      <Star size={14} className="text-amber-500 fill-amber-500" />
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-slate-500 dark:text-slate-400">
                      {product.sales.toLocaleString()} ventas
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">•</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {product.revenue}
                    </span>
                  </div>
                </div>

                {/* Trend */}
                <div className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${colorClass}`}>
                  <Icon size={12} />
                  <span>{product.change}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200/50 p-4 dark:border-slate-800/50">
        <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-500/25 transition-all hover:shadow-xl hover:shadow-amber-500/30">
          <BarChart3 size={14} />
          <span>Ver reporte completo</span>
        </button>
      </div>
    </div>
  );
}

export default TopProducts;
