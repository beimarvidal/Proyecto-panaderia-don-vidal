import { useEffect, useRef } from "react";
import { getAlertasPendientes } from "../../services/alertService";
import { useToast } from "../../context/ToastContext";

function LiveAlertsNotifier() {
  const { showToast } = useToast();

  const knownIdsRef = useRef(new Set());
  const initializedRef = useRef(false);

  useEffect(() => {
    let mounted = true;

    const checkAlerts = async () => {
      try {
        const data = await getAlertasPendientes();
        const alerts = Array.isArray(data) ? data : [];

        if (!mounted) return;

        const currentIds = new Set(alerts.map((alert) => alert.id));

        // Primera carga → NO mostrar alertas viejas
        if (!initializedRef.current) {
          knownIdsRef.current = currentIds;
          initializedRef.current = true;
          return;
        }

        // Detectar nuevas alertas
        const newAlerts = alerts.filter(
          (alert) => !knownIdsRef.current.has(alert.id)
        );

        newAlerts.forEach((alert) => {
          const prioridad = (alert.prioridad || "").toLowerCase();

          showToast({
            type:
              prioridad === "critica" || prioridad === "alta"
                ? "danger"
                : prioridad === "media"
                ? "warning"
                : "info",
            title: "Nueva alerta del sistema",
            message: alert.mensaje,
          });
        });

        knownIdsRef.current = currentIds;
      } catch (error) {
        console.error("Error verificando alertas en vivo", error);
      }
    };

    checkAlerts();

    const interval = setInterval(checkAlerts, 8000); // cada 8 segundos

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [showToast]);

  return null;
}

export default LiveAlertsNotifier;