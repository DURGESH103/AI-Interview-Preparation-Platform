import { create } from "zustand";
import api from "@/lib/api";

interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  skills: string[];
  targetCompanies: string[];
  experienceLevel: string;
  streak: number;
  totalInterviews: number;
  averageScore: number;
  weakAreas: string[];
  isPremium: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  hydrate: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Partial<User> & { password: string }) => Promise<void>;
  logout: () => void;
  fetchProfile: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: false,

  hydrate: () => {
    const token = localStorage.getItem("token");
    if (token) set({ token });
  },
  login: async (email, password) => {
    set({ isLoading: true });
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("token", data.token);
    set({ user: data.user, token: data.token, isLoading: false });
  },

  register: async (userData) => {
    set({ isLoading: true });
    const { data } = await api.post("/auth/register", userData);
    localStorage.setItem("token", data.token);
    set({ user: data.user, token: data.token, isLoading: false });
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null });
  },

  fetchProfile: async () => {
    try {
      const { data } = await api.get("/auth/profile");
      set({ user: data });
    } catch {
      localStorage.removeItem("token");
      set({ user: null, token: null });
    }
  },

  updateProfile: async (updates) => {
    const { data } = await api.patch("/auth/profile", updates);
    set({ user: data });
  },
}));
