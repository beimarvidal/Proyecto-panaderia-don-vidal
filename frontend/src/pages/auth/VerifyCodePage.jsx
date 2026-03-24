import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { verifyCodeStep2 } from "../../services/authService";

function VerifyCodePage() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const username = localStorage.getItem("pendingUsername");

  useEffect(() => {
    if (!username) {
      navigate("/");
    }
  }, [username, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = await verifyCodeStep2({ username, code });

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      navigate("/dashboard");
    } catch (error) {
      setError("Código inválido");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="mb-6 text-center text-2xl font-bold">
          Verificación de código
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Ingrese el código"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full rounded-lg border px-4 py-3"
          />

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-lg bg-amber-500 py-3 font-semibold text-white hover:bg-amber-600"
          >
            Verificar
          </button>
        </form>
      </div>
    </div>
  );
}

export default VerifyCodePage;