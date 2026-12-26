import { useState } from "react";
import { Button } from "../components/Button.jsx";
import { Input } from "../components/Input.jsx";
import { PillFilter } from "../components/PillFilter.jsx";
import { loginByRole, registerByRole } from "../redux/apis/authApi.js";
import { store, useStore } from "../redux/store.js";

const ROLES = [
  { value: "customer", label: "Customer" },
  { value: "restaurant", label: "Restaurant" },
  { value: "rider", label: "Rider" },
  { value: "admin", label: "Admin" },
];

export function Signup({ onSwitchToLogin }) {
  const [role, setRole] = useState("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [vehicleType, setVehicleType] = useState("");

  const loading = useStore((s) => s.loading);
  const error = useStore((s) => s.error);

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = { name, email, password };
    if (role !== "admin") payload.phone = phone;
    if (role === "customer" && address) payload.address = address;
    if (role === "restaurant") {
      payload.address = address;
      if (cuisineType) payload.cuisine_type = cuisineType;
    }
    if (role === "rider") payload.vehicle_type = vehicleType;

    try {
      await store.dispatch(registerByRole(role, payload));
      await store.dispatch(loginByRole(role, email, password));
    } catch {
      // error is stored in redux state
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4 py-3">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="h-3 w-3 rounded-full bg-[#D94E28]" />
          <h1 className="text-lg font-semibold tracking-tight text-stone-900">
            Create a Mepto account
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-stone-600">Role</span>
            <PillFilter options={ROLES} active={role} onChange={setRole} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Name"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            {role !== "admin" && (
              <Input
                label="Phone"
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            )}
          </div>

          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {(role === "customer" || role === "restaurant") && (
            <Input
              label={role === "customer" ? "Address (optional)" : "Address"}
              placeholder="Street, City"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required={role === "restaurant"}
            />
          )}

          {role === "restaurant" && (
            <Input
              label="Cuisine Type (optional)"
              placeholder="Indian, Italian, etc."
              value={cuisineType}
              onChange={(e) => setCuisineType(e.target.value)}
            />
          )}

          {role === "rider" && (
            <Input
              label="Vehicle Type"
              placeholder="Bike, Scooter, Car"
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              required
            />
          )}

          <Input
            label="Password"
            type="password"
            placeholder="Min 6 characters"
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
            {loading ? "Creating account..." : "Sign Up"}
          </Button>
        </form>

        <p className="mt-3 text-center text-xs text-stone-500">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-medium text-[#D94E28] hover:underline cursor-pointer"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}
