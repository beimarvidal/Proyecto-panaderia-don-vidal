import { cn } from "../../utils/cn";

const variants = {
  success: "bg-emerald-100 text-emerald-700",
  danger: "bg-red-100 text-red-700",
  warning: "bg-amber-100 text-amber-700",
  info: "bg-blue-100 text-blue-700",
  violet: "bg-violet-100 text-violet-700",
  neutral: "bg-slate-100 text-slate-700",
};

function Badge({ children, variant = "neutral", icon: Icon, className = "" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
        variants[variant],
        className
      )}
    >
      {Icon ? <Icon size={14} /> : null}
      {children}
    </span>
  );
}

export default Badge;