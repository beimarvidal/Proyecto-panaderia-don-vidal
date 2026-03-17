import { useState, useEffect } from "react";
import { verifyCodeStep2 } from "../services/authService";
import { useNavigate } from "react-router-dom";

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

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = await verifyCodeStep2(username, code, trustedDevice);

      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      localStorage.removeItem("pendingUsername");

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Código inválido");
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleVerify} style={styles.form}>
        <h2>Verificación en 2 pasos</h2>
        <p>
          Ingresa el código para el usuario: <b>{username}</b>
        </p>

        <input
          type="text"
          placeholder="Código de verificación"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          style={styles.input}
        />

        <label style={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={trustedDevice}
            onChange={(e) => setTrustedDevice(e.target.checked)}
          />
          Equipo de confianza
        </label>

        <button type="submit" style={styles.button}>
          Verificar
        </button>

        {error && <p style={styles.error}>{error}</p>}
      </form>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    background: "#f4f6f8",
  },
  form: {
    background: "#fff",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    width: "360px",
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  input: {
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    fontSize: "14px",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
  },
  button: {
    padding: "12px",
    border: "none",
    borderRadius: "8px",
    background: "#16a34a",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
  },
  error: {
    color: "red",
    fontSize: "14px",
  },
};

export default VerifyCodePage;