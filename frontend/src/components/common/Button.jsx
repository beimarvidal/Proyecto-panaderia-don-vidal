import { cn } from "../../utils/cn";

function Button({
  children,
  type = "button",
  variant = "primary",
  className = "",
  ...props
}) {
  const base =
    "inline-flex items-center justify-center rounded-2xl px-4 py-2.5 text-sm font-semibold transition";

  const variants = {
    primary: "bg-[#1E3A5F] text-white hover:bg-[#16314f]",
    secondary: "bg-[#D4A017] text-[#1E3A5F] hover:opacity-90",
    outline: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  return (
    <button
      type={type}
      className={cn(base, variants[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;