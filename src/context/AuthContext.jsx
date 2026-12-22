import { createContext, useCallback, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { loginAdmin, logout as logoutAction, clearError } from "../features/auth/authSlice";
import { AUTH_EXPIRED_EVENT } from "../utils/constants";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const dispatch = useDispatch();
  const { admin, token, status, error } = useSelector((s) => s.auth);

  const login = useCallback(
    async (credentials) => {
      const result = await dispatch(loginAdmin(credentials));
      return loginAdmin.fulfilled.match(result);
    },
    [dispatch]
  );

  const logout = useCallback(() => dispatch(logoutAction()), [dispatch]);
  const resetError = useCallback(() => dispatch(clearError()), [dispatch]);

  // api.js fires this when the server answers 401 on a protected call
  useEffect(() => {
    const onExpired = () => {
      if (token) {
        dispatch(logoutAction());
        toast.error("Your session expired. Please sign in again.");
      }
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [dispatch, token]);

  const value = useMemo(
    () => ({
      admin,
      token,
      isAuthenticated: Boolean(token),
      isAdmin: admin?.role === "admin",
      loading: status === "loading",
      error,
      login,
      logout,
      resetError,
    }),
    [admin, token, status, error, login, logout, resetError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
