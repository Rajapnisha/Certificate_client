import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { ROUTES } from "../utils/constants";

/** Sends visitors to /login, and non-admins to /unauthorized. */
export default function ProtectedRoute({ role = "admin" }) {
  const { isAuthenticated, admin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  if (role && admin?.role !== role) return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  return <Outlet />;
}
