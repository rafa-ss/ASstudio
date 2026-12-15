import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { apiGet, apiRequest } from "../services/api";
import type { AdminUser } from "../types/domain";
import { themeFromSettings, type Theme } from "../theme/theme";

interface AuthResponse {
  admin: AdminUser;
  theme?: Partial<Theme>;
}

interface AuthContextValue {
  admin: AdminUser | null;
  adminTheme: Theme | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateAdminTheme: (theme: Theme) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [adminTheme, setAdminTheme] = useState<Theme | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await apiGet<AuthResponse>("/admin/auth/me");
      setAdmin(data.admin);
      setAdminTheme(data.theme ? themeFromSettings({ theme: data.theme }) : null);
    } catch {
      setAdmin(null);
      setAdminTheme(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiRequest<AuthResponse>("/admin/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setAdmin(data.admin);
    setAdminTheme(data.theme ? themeFromSettings({ theme: data.theme }) : null);
  }, []);

  const logout = useCallback(async () => {
    await apiRequest<void>("/admin/auth/logout", { method: "POST" }).catch(() => undefined);
    setAdmin(null);
    setAdminTheme(null);
  }, []);

  const updateAdminTheme = useCallback((theme: Theme) => setAdminTheme(theme), []);

  const value = useMemo(
    () => ({ admin, adminTheme, loading, login, logout, updateAdminTheme }),
    [admin, adminTheme, loading, login, logout, updateAdminTheme],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return context;
}
