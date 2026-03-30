import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { verifyCodeStep2 } from "../../services/authService";
import { setToken } from "../../services/authStorage";
import Button from "../../components/common/Button";

function VerifyCodePage() {
  const [code, setCode] = useState("");
  const [trustedDevice, setTrustedDevice] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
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
      const data = await verifyCodeStep2({
        username,
        code,
        trustedDevice,
      });

      const token =
        data?.token ||
        data?.data?.token ||
        data?.accessToken ||
        data?.jwt ||
        "";

      if (token) {
        setToken(token);
      }

      localStorage.removeItem("pendingUsername");
      navigate("/dashboard");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Código inválido";

      setError(message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F5F0] p-4">
      <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-xl ring-1 ring-slate-200">
        <h1 className="text-3xl font-bold text-[#1E3A5F]">
          Verificación 2FA
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Ingresa el código de verificación
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="text"
            placeholder="Código"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-[#D4A017]"
          />

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={trustedDevice}
              onChange={(e) => setTrustedDevice(e.target.checked)}
            />
            Confiar en este dispositivo
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <Button type="submit" className="w-full">
            Verificar
          </Button>
        </form>
      </div>
    </div>
  );
}

export default VerifyCodePage;