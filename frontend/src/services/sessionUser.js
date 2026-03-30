export const getSessionUser = () => {
  const token = localStorage.getItem("token");
  const pendingUsername = localStorage.getItem("pendingUsername");

  if (!token) {
    const fallbackName = pendingUsername || "Usuario";

    return {
      name: fallbackName,
      role: "Empleado",
      initial: fallbackName.charAt(0).toUpperCase(),
    };
  }

  try {
    const payloadBase64 = token.split(".")[1];

    if (!payloadBase64) {
      throw new Error("Token inválido");
    }

    const base64 = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
    const payloadJson = atob(base64);
    const payload = JSON.parse(payloadJson);

    const fullName = `${payload.nombre || ""} ${payload.apellido || ""}`.trim();

    const name =
      fullName ||
      payload.fullName ||
      payload.name ||
      payload.username ||
      payload.sub ||
      pendingUsername ||
      "Usuario";

    const rawRole =
      payload.role ||
      (Array.isArray(payload.roles) && payload.roles.length > 0
        ? payload.roles[0]
        : "EMPLEADO");

    const roleMap = {
      ADMIN: "Administrador",
      ADMINISTRADOR: "Administrador",
      SUPERVISOR: "Supervisor",
      EMPLEADO: "Empleado",
      USER: "Empleado",
      VENDEDOR: "Vendedor",
      PRODUCCION: "Producción",
      ALMACEN: "Almacén",
      GERENTE: "Gerente",
    };

    const normalizedRole =
      roleMap[String(rawRole || "").toUpperCase()] || "Empleado";

    return {
      name,
      role: normalizedRole,
      initial: name.charAt(0).toUpperCase(),
    };
  } catch (error) {
    const fallbackName = pendingUsername || "Usuario";

    return {
      name: fallbackName,
      role: "Empleado",
      initial: fallbackName.charAt(0).toUpperCase(),
    };
  }
};