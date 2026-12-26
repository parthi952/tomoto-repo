import { useState } from "react";
import { Button } from "../../../components/Button.jsx";
import { Card } from "../../../components/Card.jsx";
import { Input } from "../../../components/Input.jsx";
import { PillFilter } from "../../../components/PillFilter.jsx";
import { placeOrder } from "../../../redux/apis/orderApi.js";
import { store, useStore } from "../../../redux/store.js";
import { PaymentSummary } from "./components/PaymentSummary.jsx";

const METHODS = [
  { value: "upi", label: "UPI" },
  { value: "card", label: "Card" },
  { value: "cod", label: "Cash on Delivery" },
];

export function PaymentPage({ restaurantId, items = [], total = 0, onSuccess }) {
  const profile = useStore((s) => s.profile);
  const [address, setAddress] = useState(profile?.address || "");
  const [method, setMethod] = useState("upi");
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleLiveLocation() {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          setAddress(data.display_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        } catch {
          setAddress(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setError(err.message || "Unable to fetch location.");
        setLocating(false);
      }
    );
  }

  async function handlePay(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await store.dispatch(
        placeOrder({
          restaurant_id: restaurantId,
          delivery_address: address,
          items,
        })
      );
      onSuccess?.(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-2xl grid-cols-1 gap-5">
      <PaymentSummary items={items} total={total} />
      <Card title="Payment & Delivery">
        <form onSubmit={handlePay} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-stone-600">Delivery Address</span>
              <div className="flex items-center gap-3">
                {profile?.address && (
                  <button
                    type="button"
                    onClick={() => setAddress(profile.address)}
                    className="text-xs font-semibold text-stone-600 hover:underline cursor-pointer"
                  >
                    Use Saved Address
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLiveLocation}
                  disabled={locating}
                  className="text-xs font-semibold text-[#A40507] hover:underline cursor-pointer disabled:opacity-50"
                >
                  {locating ? "Fetching..." : "Use Live Location"}
                </button>
              </div>
            </div>
            <Input
              placeholder="Street, City, Pincode"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-stone-600">
              Payment Method
            </span>
            <PillFilter options={METHODS} active={method} onChange={setMethod} />
          </div>
          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs text-rose-600">
              {error}
            </p>
          )}
          <Button type="submit" disabled={submitting || items.length === 0}>
            {submitting ? "Placing Order..." : "Confirm & Pay"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
