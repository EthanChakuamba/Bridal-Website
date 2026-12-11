import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("boutique_admin_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .adminMe()
      .then((a) => setAdmin(a))
      .catch(() => localStorage.removeItem("boutique_admin_token"))
      .finally(() => setLoading(false));
  }, []);

  async function login(username, password) {
    const { token, admin } = await api.adminLogin(username, password);
    localStorage.setItem("boutique_admin_token", token);
    setAdmin(admin);
    return admin;
  }

  function logout() {
    localStorage.removeItem("boutique_admin_token");
    setAdmin(null);
  }

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
