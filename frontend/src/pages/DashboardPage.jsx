import { useNavigate } from "react-router-dom";

const DashboardPage = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem("username");

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    navigate("/");
  };

  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>Don Vidal</h2>
        <p style={styles.user}>Usuario: {username}</p>

        <nav style={styles.menu}>
          <button style={styles.menuButton}>Productos</button>
          <button style={styles.menuButton}>Inventario</button>
          <button style={styles.menuButton}>Ventas</button>
          <button style={styles.menuButton}>Producción</button>
          <button style={styles.menuButton}>Usuarios</button>
        </nav>

        <button onClick={cerrarSesion} style={styles.logoutButton}>
          Cerrar sesión
        </button>
      </aside>

      <main style={styles.main}>
        <h1>Panel principal</h1>
        <p>Bienvenido al sistema de autenticación de la Panadería Don Vidal.</p>

        <div style={styles.cards}>
          <div style={styles.card}>
            <h3>Productos</h3>
            <p>Administración de panes, precios y stock.</p>
          </div>

          <div style={styles.card}>
            <h3>Inventario</h3>
            <p>Control de harina, azúcar, levadura y otros insumos.</p>
          </div>

          <div style={styles.card}>
            <h3>Ventas</h3>
            <p>Registro y consulta de ventas diarias.</p>
          </div>

          <div style={styles.card}>
            <h3>Producción</h3>
            <p>Planificación y seguimiento de producción.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    background: "#f5f5f5",
  },
  sidebar: {
    width: "260px",
    background: "#8B5E3C",
    color: "#fff",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  logo: {
    margin: 0,
    marginBottom: "20px",
  },
  user: {
    marginBottom: "20px",
  },
  menu: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  menuButton: {
    padding: "12px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "15px",
  },
  logoutButton: {
    marginTop: "20px",
    padding: "12px",
    border: "none",
    borderRadius: "8px",
    background: "#5c3d28",
    color: "#fff",
    cursor: "pointer",
  },
  main: {
    flex: 1,
    padding: "32px",
  },
  cards: {
    marginTop: "24px",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
};

export default DashboardPage;