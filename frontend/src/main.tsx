import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastProvider } from "./components/admin/Toast";
import "./styles/index.css";
import { applyTheme, readCachedTheme } from "./theme/theme";

const initialScope = window.location.pathname.startsWith("/admin") ? "admin" : "public";
applyTheme(readCachedTheme(initialScope), initialScope);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </AuthProvider>
  </StrictMode>,
);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.error("Não foi possível registrar as notificações do painel:", error);
    });
  });
}
