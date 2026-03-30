import { cn } from "../../utils/cn";

function Card({ children, className = "" }) {
  return (
    <div
      className={cn(
        "rounded-[24px] bg-white p-5 shadow-md ring-1 ring-slate-200",
        className
      )}
    >
      {children}
    </div>
  );
}

export default Card;