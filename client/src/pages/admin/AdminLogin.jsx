import { useState } from "react";
import { Lock, LogIn, Sparkles, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

export default function AdminLogin({ navigate }) {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(username, password);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setBusy(false);
    }
  }

  async function demoLogin() {
    setError("");
    setBusy(true);
    try {
      await login("admin", "admin123");
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-taupe-900 p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6 text-cream-100">
          <div className="inline-grid place-items-center w-12 h-12 rounded-sm bg-gold-500 mb-3">
            <Lock size={22} />
          </div>
          <h1 className="font-serif text-3xl">Boutique Admin</h1>
          <p className="text-cream-200/70 text-sm mt-1">Maison Lumière · Manager Dashboard</p>
        </div>

        <div className="card p-6">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Username</label>
              <input
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            {error && (
              <p className="text-sm text-rose-600 bg-rose-50 rounded-sm px-3 py-2">{error}</p>
            )}
            <button type="submit" disabled={busy} className="btn-primary w-full">
              <LogIn size={16} /> {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-cream-200">
            <button onClick={demoLogin} disabled={busy} className="btn-gold w-full">
              <Sparkles size={16} /> Demo Admin Login
            </button>
            <p className="text-[11px] text-taupe-400 mt-2 text-center">
              Instant access to inventory, orders &amp; appointments.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate("/")}
          className="mt-6 mx-auto flex items-center gap-1 text-cream-200/70 hover:text-cream-100 text-sm"
        >
          <ArrowLeft size={14} /> Back to storefront
        </button>
      </div>
    </div>
  );
}
