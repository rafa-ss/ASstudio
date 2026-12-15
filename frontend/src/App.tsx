import { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./routes/AppRoutes";
import { usePublicSettings } from "./hooks/usePublicSettings";
import { applyTheme, themeFromSettings } from "./theme/theme";

function ThemeFromPublicSettings() {
  const data = usePublicSettings();

  useEffect(() => {
    if (!data?.settings) return;
    applyTheme(themeFromSettings(data.settings as unknown as Record<string, unknown>));
  }, [data]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeFromPublicSettings />
      <AppRoutes />
    </BrowserRouter>
  );
}
