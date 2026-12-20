import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { token } = useAuth();
  const role = localStorage.getItem("medops_role");
  const adminUser = localStorage.getItem("medops_admin_user");
  const isAdminSession = role === "admin" && Boolean(adminUser);

  if (!token && !isAdminSession) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;