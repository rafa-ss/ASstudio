import { useEffect } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import { AppRoutes } from "./routes/AppRoutes";
import { useAuth } from "./contexts/AuthContext";
import { usePublicSettings } from "./hooks/usePublicSettings";
import { applyTheme, readCachedTheme, themeFromSettings } from "./theme/theme";

function ThemeController() {
  const { pathname } = useLocation();
  const publicData = usePublicSettings();
  const { adminTheme } = useAuth();
  const adminArea = pathname === "/admin" || pathname.startsWith("/admin/");

  useEffect(() => {
    if (adminArea) return;
    const publicTheme = publicData?.settings
      ? themeFromSettings(publicData.settings as unknown as Record<string, unknown>, "public")
      : readCachedTheme("public");
    applyTheme(publicTheme, "public");
  }, [adminArea, publicData]);

  useEffect(() => {
    if (!adminArea) return;
    applyTheme(adminTheme ?? readCachedTheme("admin"), "admin");
  }, [adminArea, adminTheme]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeController />
      <AppRoutes />
    </BrowserRouter>
  );
}
