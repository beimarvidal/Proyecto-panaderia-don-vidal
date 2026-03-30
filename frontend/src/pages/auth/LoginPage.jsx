import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginStep1 } from "../../services/authService";
import Button from "../../components/common/Button";

function LoginPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await loginStep1(form);
      localStorage.setItem("pendingUsername", form.username);
      navigate("/verify-code");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Credenciales inválidas";

      setError(message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F5F0] p-4">
      <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-xl ring-1 ring-slate-200">
        <h1 className="text-3xl font-bold text-[#1E3A5F]">Iniciar sesión</h1>
        <p className="mt-2 text-sm text-slate-500">
          Bienvenido al sistema Don Vidal
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="text"
            name="username"
            placeholder="Usuario"
            value={form.username}
            onChange={handleChange}
            className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#D4A017]"
          />

          <input
            type="password"
            name="password"
            placeholder="Contraseña"
            value={form.password}
            onChange={handleChange}
            className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#D4A017]"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <Button type="submit" className="w-full">
            Continuar
          </Button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;