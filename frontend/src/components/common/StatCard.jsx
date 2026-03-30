import Card from "./Card";

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClassName = "bg-[#F4E6B2] text-[#1E3A5F]",
  valueClassName = "text-[#1E3A5F]",
}) {
  return (
    <Card className="bg-linear-to-br from-white to-slate-50">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className={`mt-2 text-3xl font-bold ${valueClassName}`}>
            {value}
          </h3>
          {subtitle ? (
            <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
          ) : null}
        </div>

        {Icon ? (
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl ${iconClassName}`}
          >
            <Icon size={24} />
          </div>
        ) : null}
      </div>
    </Card>
  );
}

export default StatCard;