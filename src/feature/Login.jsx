import { useState } from "react";
import { Button } from "../components/Button.jsx";
import { Input } from "../components/Input.jsx";
import { PillFilter } from "../components/PillFilter.jsx";
import { loginByRole } from "../redux/apis/authApi.js";
import { store, useStore } from "../redux/store.js";

const ROLES = [
  { value: "customer", label: "Customer" },
  { value: "restaurant", label: "Restaurant" },
  { value: "rider", label: "Rider" },
  { value: "admin", label: "Admin" },
];

export function Login({ onSwitchToSignup }) {
  const [role, setRole] = useState("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const loading = useStore((s) => s.loading);
  const error = useStore((s) => s.error);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await store.dispatch(loginByRole(role, email, password));
    } catch {
      // error is already stored in redux state
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="h-3 w-3 rounded-full bg-[#D94E28]" />
          <h1 className="text-xl font-semibold tracking-tight text-stone-900">
            Sign in to Mepto
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-stone-600">Role</span>
            <PillFilter options={ROLES} active={role} onChange={setRole} />
          </div>

          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs text-rose-600">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-stone-500">
          Don&apos;t have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToSignup}
            className="font-medium text-[#D94E28] hover:underline cursor-pointer"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}
