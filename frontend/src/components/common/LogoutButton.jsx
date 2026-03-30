import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "./Button";
import { clearAuth } from "../../services/authStorage";

function LogoutButton() {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    navigate("/", { replace: true });
  };

  return (
    <Button variant="outline" onClick={handleLogout} className="gap-2">
      <LogOut size={16} />
      Cerrar sesión
    </Button>
  );
}

export default LogoutButton;