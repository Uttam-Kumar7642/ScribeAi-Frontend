import { create } from "zustand";
import api from "../utils/api";

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem("token") || null,
  loading: false,
  initialized: false,

  init: async () => {
    const token = localStorage.getItem("token");
    if (!token) { set({ initialized: true }); return; }
    try {
      const res = await api.get("/auth/me");
      set({ user: res.data.user, token, initialized: true });
    } catch {
      localStorage.removeItem("token");
      set({ user: null, token: null, initialized: true });
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const res = await api.post("/auth/login", { email, password });
      const { token, user } = res.data;
      localStorage.setItem("token", token);
      set({ token, user, loading: false });
      return { success: true };
    } catch (err) {
      set({ loading: false });
      const data = err.response?.data;
      return {
        success: false,
        error: data?.error || "Login failed",
        requiresVerification: data?.requiresVerification || false,
        email: data?.email,
      };
    }
  },

  register: async (name, email, password) => {
    set({ loading: true });
    try {
      const res = await api.post("/auth/register", { name, email, password });
      set({ loading: false });
      return { success: true, requiresVerification: res.data.requiresVerification };
    } catch (err) {
      set({ loading: false });
      return { success: false, error: err.response?.data?.error || "Registration failed" };
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null });
  },

  updateUser: (updates) => set((state) => ({ user: { ...state.user, ...updates } })),
}));

export default useAuthStore;
