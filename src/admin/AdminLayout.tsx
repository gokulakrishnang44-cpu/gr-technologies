
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";
import "./Admin.css";

export default function AdminLayout() {
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState("");

  async function verifyAdmin() {
    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData.session;

    if (!session) {
      setIsAdmin(false);
      setEmail("");
      setChecking(false);
      return;
    }

    const { data, error } = await supabase.rpc("is_admin");

    if (error || data !== true) {
      await supabase.auth.signOut();
      setIsAdmin(false);
      setEmail("");
    } else {
      setIsAdmin(true);
      setEmail(session.user.email ?? "");
    }

    setChecking(false);
  }

  useEffect(() => {
    void verifyAdmin();
  }, []);

  async function handleLogin(emailInput: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({
      email: emailInput,
      password,
    });

    if (error) {
      throw error;
    }

    const { data, error: adminError } = await supabase.rpc("is_admin");

    if (adminError || data !== true) {
      await supabase.auth.signOut();
      throw new Error("This account is not an authorized administrator.");
    }

    const { data: userData } = await supabase.auth.getUser();
    setEmail(userData.user?.email ?? emailInput);
    setIsAdmin(true);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setIsAdmin(false);
    setEmail("");
  }

  if (checking) {
    return <div className="loading-screen">Verifying secure admin access...</div>;
  }

  if (!isAdmin) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return <AdminDashboard email={email} onLogout={handleLogout} />;
}
