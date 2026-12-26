import { useEffect, useState } from "react";
import { Login } from "./feature/Login.jsx";
import { Signup } from "./feature/Signup.jsx";
import { Layout } from "./layout/layout.jsx";
import { AppRouter } from "./layout/router.jsx";
import { useStore } from "./redux/store.js";

const DEFAULT_TAB = {
  customer: "restaurants",
  restaurant: "store",
  rider: "rider",
  admin: "admin",
};

export default function App() {
  const token = useStore((s) => s.token);
  const role = useStore((s) => s.role);
  const [activeTab, setActiveTab] = useState(DEFAULT_TAB[role] || "restaurants");
  const [authMode, setAuthMode] = useState("login");

  useEffect(() => {
    if (role && DEFAULT_TAB[role]) {
      setActiveTab(DEFAULT_TAB[role]);
    }
  }, [role]);

  if (!token) {
    return authMode === "signup" ? (
      <Signup onSwitchToLogin={() => setAuthMode("login")} />
    ) : (
      <Login onSwitchToSignup={() => setAuthMode("signup")} />
    );
  }

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      <AppRouter activeTab={activeTab} onTabChange={setActiveTab} />
    </Layout>
  );
}
