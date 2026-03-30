import { Navigate } from "react-router-dom";
import { getToken } from "../services/authStorage";

function ProtectedRoute({ children }) {
  const token = getToken();

  if (!token || token.trim() === "") {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;