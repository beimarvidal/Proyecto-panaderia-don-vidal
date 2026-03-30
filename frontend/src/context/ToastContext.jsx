import { createContext, useContext, useMemo, useState } from "react";
import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react";

const ToastContext = createContext(null);

const toastStyles = {
  success: {
    container: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: CircleCheck,
  },
  error: {
    container: "border-red-200 bg-red-50 text-red-800",
    icon: CircleX,
  },
  warning: {
    container: "border-amber-200 bg-amber-50 text-amber-800",
    icon: TriangleAlert,
  },
  info: {
    container: "border-blue-200 bg-blue-50 text-blue-800",
    icon: Info,
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const showToast = ({ type = "info", title, message }) => {
    const id = Date.now() + Math.random();

    setToasts((prev) => [...prev, { id, type, title, message }]);

    setTimeout(() => {
      removeToast(id);
    }, 3500);
  };

  const value = useMemo(
    () => ({
      showToast,
    }),
    []
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="fixed right-4 top-4 z-[9999] flex w-full max-w-sm flex-col gap-3">
        {toasts.map((toast) => {
          const style = toastStyles[toast.type] || toastStyles.info;
          const Icon = style.icon;

          return (
            <div
              key={toast.id}
              className={`rounded-2xl border p-4 shadow-lg backdrop-blur ${style.container}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <Icon size={20} />
                </div>

                <div className="flex-1">
                  <h4 className="font-semibold">{toast.title}</h4>
                  {toast.message ? (
                    <p className="mt-1 text-sm opacity-90">{toast.message}</p>
                  ) : null}
                </div>

                <button
                  onClick={() => removeToast(toast.id)}
                  className="rounded-lg p-1 hover:bg-white/40"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast debe usarse dentro de ToastProvider");
  }

  return context;
}