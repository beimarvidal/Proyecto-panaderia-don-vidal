import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginStep1 } from "../../services/authService";

function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = await loginStep1(form);

      localStorage.setItem("pendingUsername", form.username);

      if (data.requiresTwoFactor) {
        navigate("/verify-code");
      } else {
        if (data.token) {
          localStorage.setItem("token", data.token);
        }
        navigate("/dashboard");
      }
    } catch (error) {
      setError("Credenciales incorrectas");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="mb-6 text-center text-3xl font-bold">Iniciar sesión</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="username"
            placeholder="Usuario"
            value={form.username}
            onChange={handleChange}
            className="w-full rounded-lg border px-4 py-3"
          />

          <input
            type="password"
            name="password"
            placeholder="Contraseña"
            value={form.password}
            onChange={handleChange}
            className="w-full rounded-lg border px-4 py-3"
          />

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-lg bg-amber-500 py-3 font-semibold text-white hover:bg-amber-600"
          >
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;