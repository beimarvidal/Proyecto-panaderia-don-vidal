import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../../context/AuthContext";
import { Bell } from "lucide-react";
import { getAlertasPendientes } from "../../services/alertService";

function Navbar() {
  const navigate = useNavigate();
  const { logout } = useAuthContext();

  const [pendingAlerts, setPendingAlerts] = useState(0);

  useEffect(() => {
    loadAlerts();

    const interval = setInterval(() => {
      loadAlerts();
    }, 10000); // cada 10 segundos

    return () => clearInterval(interval);
  }, []);

  const loadAlerts = async () => {
    try {
      const data = await getAlertasPendientes();
      setPendingAlerts(Array.isArray(data) ? data.length : 0);
    } catch (error) {
      console.error("Error cargando alertas", error);
      setPendingAlerts(0);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
      <h1 className="text-xl font-bold text-[#1E3A5F]">
        Sistema de Gestión Panadería
      </h1>

      <div className="flex items-center gap-4">
        {/* 🔔 CAMPANA */}
        <button
          onClick={() => navigate("/alerts")}
          className="relative rounded-lg bg-gray-100 p-2 hover:bg-gray-200"
        >
          <Bell size={20} />

          {pendingAlerts > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] rounded-full bg-red-500 px-1 text-xs font-bold text-white">
              {pendingAlerts > 99 ? "99+" : pendingAlerts}
            </span>
          )}
        </button>

        {/* 🔴 LOGOUT */}
        <button
          onClick={handleLogout}
          className="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}

export default Navbar;