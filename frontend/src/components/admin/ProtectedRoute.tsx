import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { admin, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink-950">
        <p className="text-[0.65rem] uppercase tracking-luxe text-cream">Verificando acesso...</p>
      </div>
    );
  }

  if (!admin) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}
