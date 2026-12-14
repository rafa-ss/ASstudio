import { useState, type FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { Logo } from "../components/brand/Logo";
import { Button } from "../components/ui/Button";
import { useAuth } from "../contexts/AuthContext";

export function AdminLoginPage() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (admin) return <Navigate to="/admin" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-ink px-5 py-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,190,162,0.09),transparent_55%)]" />
      <div className="relative w-full max-w-md border border-white/10 bg-ink-900 p-8 sm:p-10">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-8 text-center">
          <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Acesso restrito</p>
          <h1 className="mt-3 font-display text-4xl text-bone">Painel administrativo</h1>
          <p className="mt-3 text-sm leading-relaxed text-mist">Entre para gerenciar agenda, serviços, clientes e publicações.</p>
        </div>
        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-[0.62rem] font-semibold uppercase tracking-luxe text-mist">E-mail</span>
            <input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full border border-white/15 bg-ink px-4 py-3 text-sm text-bone outline-none transition-colors focus:border-cream/70" placeholder="admin@asstudio.local" />
          </label>
          <label className="block">
            <span className="text-[0.62rem] font-semibold uppercase tracking-luxe text-mist">Senha</span>
            <input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full border border-white/15 bg-ink px-4 py-3 text-sm text-bone outline-none transition-colors focus:border-cream/70" placeholder="••••••••" />
          </label>
          {error && <p className="border border-red-300/30 bg-red-300/[0.06] p-3 text-sm text-red-200">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            <LockKeyhole className="h-4 w-4" /> {submitting ? "Entrando..." : "Entrar"}
          </Button>
        </form>
      </div>
    </main>
  );
}
