import { useEffect } from "react";
import { fetchProfile } from "../redux/apis/authApi.js";
import { store, useStore } from "../redux/store.js";

const ROLE_TABS = {
  customer: [
    { id: "restaurants", label: "Home" },
    { id: "orders", label: "Orders" },
    { id: "profile", label: "Profile" },
  ],
  restaurant: [
    { id: "store", label: "Queue" },
    { id: "add-product", label: "Menu" },
    { id: "orders", label: "Orders" },
    { id: "profile", label: "Profile" },
  ],
  rider: [
    { id: "rider", label: "Dispatch" },
    { id: "orders", label: "Runs" },
    { id: "profile", label: "Profile" },
  ],
  admin: [
    { id: "admin", label: "Control" },
    { id: "profile", label: "Profile" },
  ],
};

export function Layout({ activeTab, onTabChange, children }) {
  const role = useStore((s) => s.role) || "customer";
  const profile = useStore((s) => s.profile);
  const tabs = ROLE_TABS[role] || ROLE_TABS.customer;

  useEffect(() => {
    store.dispatch(fetchProfile()).catch(() => {});
  }, [role]);

  return (
    <div className="min-h-screen bg-[#F7F7FA] text-gray-900 pb-20 md:pb-8">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#2A004D] via-[#3B006A] to-[#2A004D] text-white shadow-md">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-3 px-4 py-3 md:px-6">
          <button
            type="button"
            onClick={() => onTabChange(tabs[0].id)}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#E02458] text-sm font-black text-white shadow-sm">
              TL
            </span>
            <div className="leading-tight">
              <div className="text-base font-extrabold tracking-tight">
                Tomato<span className="text-[#FF6B93]">Live</span>
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-purple-200">
                {role} portal • 10 min delivery
              </div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1 rounded-full bg-white/10 p-1 backdrop-blur">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-white text-[#2A004D] shadow-sm"
                    : "text-purple-100 hover:bg-white/15"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {profile && (
              <button
                type="button"
                onClick={() => onTabChange("profile")}
                className="hidden sm:flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                <span className="max-w-[120px] truncate">{profile.name}</span>
                <span className="rounded-full bg-[#E02458] px-2 py-0.5 text-[10px] font-bold uppercase">
                  {role}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => store.dispatch({ type: "LOGOUT" })}
              className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#E02458] transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-4 py-5 md:px-6 md:py-6">{children}</main>

      {/* Mobile bottom tab bar (Zepto-style) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex md:hidden items-center justify-around border-t border-gray-200 bg-white px-2 py-2 shadow-lg">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`flex-1 rounded-xl py-1.5 text-xs font-bold transition-colors ${
              activeTab === tab.id
                ? "bg-purple-50 text-[#2A004D]"
                : "text-gray-500"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
