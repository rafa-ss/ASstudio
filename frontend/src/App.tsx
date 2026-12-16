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
    const logoUrl = publicData?.settings.logoUrl || "";
    const href = logoUrl || "/favicon.svg";
    let icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');

    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }

    icon.href = href;
    const pathname = new URL(href, window.location.origin).pathname.toLowerCase();
    if (pathname.endsWith(".svg")) icon.type = "image/svg+xml";
    else icon.removeAttribute("type");
  }, [publicData?.settings.logoUrl]);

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
