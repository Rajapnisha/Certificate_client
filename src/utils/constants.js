export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const TOKEN_KEY = "cheran_admin_token";
export const AUTH_EXPIRED_EVENT = "auth:expired";
export const BRAND = "Cheran Webinars";

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  ADMIN_LOGIN: "/admin/login",
  ADMIN_REGISTER: "/admin/register",
  REGISTER: "/register",
  VERIFY: "/verify",
  UNAUTHORIZED: "/unauthorized",
  ADMIN: "/admin",
  ADMIN_WEBINARS: "/admin/webinars",
  ADMIN_STUDENTS: "/admin/students",
  ADMIN_CERTIFICATES: "/admin/certificates",
};
