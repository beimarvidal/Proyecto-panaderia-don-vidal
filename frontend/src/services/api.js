import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// 🔐 INTERCEPTOR REQUEST (envía token)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  const isAuthEndpoint =
    config.url?.includes("/auth/login") ||
    config.url?.includes("/auth/verify");

  if (token && !isAuthEndpoint) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ⚠️ INTERCEPTOR RESPONSE (maneja errores 401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("Token inválido o expirado");
      localStorage.removeItem("token");

      // opcional: redirigir al login
      window.location.href = "/";
    }

    return Promise.reject(error);
  }
);

export default api;