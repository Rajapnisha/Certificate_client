import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import authService from "./authService";
import { TOKEN_KEY } from "../../utils/constants";
import { decodeToken, isTokenExpired, errorMessage } from "../../utils/helpers";

function loadSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return { token: null, admin: null };
  if (isTokenExpired(token)) {
    localStorage.removeItem(TOKEN_KEY);
    return { token: null, admin: null };
  }
  const p = decodeToken(token);
  return { token, admin: { email: p.email, role: p.role } };
}

export const loginAdmin = createAsyncThunk("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const data = await authService.login(credentials);
    localStorage.setItem(TOKEN_KEY, data.token);
    const p = decodeToken(data.token);
    return { token: data.token, admin: { email: data.admin.email, role: p?.role || "admin" } };
  } catch (err) {
    return rejectWithValue(errorMessage(err, "Login failed"));
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState: { ...loadSession(), status: "idle", error: null },
  reducers: {
    logout(state) {
      localStorage.removeItem(TOKEN_KEY);
      state.token = null;
      state.admin = null;
      state.status = "idle";
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAdmin.pending, (s) => {
        s.status = "loading";
        s.error = null;
      })
      .addCase(loginAdmin.fulfilled, (s, a) => {
        s.status = "succeeded";
        s.token = a.payload.token;
        s.admin = a.payload.admin;
      })
      .addCase(loginAdmin.rejected, (s, a) => {
        s.status = "failed";
        s.error = a.payload || "Login failed";
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
