import { Navigate } from "react-router-dom";
import authService from "./authService";

function RequireRole({ role, children }) {
  const currentRole = authService.getRole();

  if (!currentRole) {
    return <Navigate to="/" replace />;
  }

  const roles = Array.isArray(role) ? role : [role];

  if (!roles.includes(currentRole)) {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
}

export default RequireRole;
