import { useEffect, useState } from "react";
import { apiRequest } from "../../redux/apis/client.js";
import { getRiderOrders } from "../../redux/apis/orderApi.js";
import {
  acceptRiderOffer,
  getRiderOffers,
  pingRiderLocation,
  updateRiderAvailability,
  updateRiderOrderStatus,
} from "../../redux/apis/riderApi.js";
import { store, useStore } from "../../redux/store.js";

const WS_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/^http/, "ws");

export function RiderConsole() {
  const { user, profile } = useStore();
  const riderId = user?.id || profile?.id;
  const [online, setOnline] = useState(navigator.onLine);
  const [netOnline, setNetOnline] = useState(navigator.onLine);
  const [locationActive, setLocationActive] = useState(false);
  const [orders, setOrders] = useState([]);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [offers, setOffers] = useState([]);
  const [actionError, setActionError] = useState("");

  async function loadAssigned() {
    const [readyOrders, pickedUpOrders, READYOrders, PICKED_UPOrders] = await Promise.all([
      store.dispatch(getRiderOrders("ready")).catch(() => []),
      store.dispatch(getRiderOrders("picked_up")).catch(() => []),
      store.dispatch(getRiderOrders("READY")).catch(() => []),
      store.dispatch(getRiderOrders("PICKED_UP")).catch(() => []),
    ]);
    const combined = [
      ...(readyOrders || []),
      ...(pickedUpOrders || []),
      ...(READYOrders || []),
      ...(PICKED_UPOrders || []),
    ];
    const unique = Array.from(new Map(combined.map((o) => [o.id, o])).values());
    setOrders(unique);
    if (online) {
      const [avail, offerRes] = await Promise.all([
        apiRequest("/rider/orders/available", { token: store.getState().token }).catch(() => []),
        riderId ? store.dispatch(getRiderOffers(riderId)).catch(() => ({ offers: [] })) : Promise.resolve({ offers: [] }),
      ]);
      setAvailableOrders(avail || []);
      setOffers(offerRes?.offers || []);
    } else {
      setAvailableOrders([]);
      setOffers([]);
    }
  }

  async function handleAcceptOffer(offerId) {
    if (!riderId) return;
    setActionError("");
    try {
      await store.dispatch(acceptRiderOffer(riderId, offerId));
      loadAssigned();
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleAcceptOrder(orderId) {
    setActionError("");
    try {
      await apiRequest(`/rider/orders/${orderId}/accept`, {
        method: "POST",
        token: store.getState().token,
      });
      loadAssigned();
    } catch (err) {
      setActionError(err.message);
    }
  }

  useEffect(() => {
    loadAssigned();
    const timer = setInterval(loadAssigned, 5000);

    const syncAvailability = (isNet, isLoc) => {
      const next = isNet && isLoc;
      setOnline(next);
      store.dispatch(updateRiderAvailability({ is_available: next })).catch(() => {});
    };

    const handleOnline = () => {
      setNetOnline(true);
      syncAvailability(true, locationActive);
    };
    const handleOffline = () => {
      setNetOnline(false);
      syncAvailability(false, locationActive);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    let watchId = null;
    if ("geolocation" in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setLocationActive(true);
          syncAvailability(navigator.onLine, true);
          if (riderId && pos?.coords) {
            store
              .dispatch(
                pingRiderLocation(riderId, {
                  lat: pos.coords.latitude,
                  lng: pos.coords.longitude,
                  is_available: navigator.onLine,
                })
              )
              .catch(() => {});
          }
        },
        () => {
          setLocationActive(false);
          syncAvailability(navigator.onLine, false);
        },
        { enableHighAccuracy: true, maximumAge: 10000 }
      );
    } else {
      setLocationActive(false);
      syncAvailability(navigator.onLine, false);
    }

    return () => {
      clearInterval(timer);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  useEffect(() => {
    const token = store.getState().token;
    if (!online || !riderId || !token) return undefined;
    const ws = new WebSocket(
      `${WS_URL}/rider/ws/riders/${riderId}?token=${encodeURIComponent(token)}`
    );
    ws.onmessage = () => {
      loadAssigned();
    };
    return () => ws.close();
  }, [online, riderId]);

  async function toggleDuty() {
    const next = !online;
    setOnline(next);
    await store.dispatch(updateRiderAvailability({ is_available: next })).catch(() => {});
  }

  async function handleStatus(orderId, nextStatus) {
    await store.dispatch(updateRiderOrderStatus(orderId, nextStatus)).catch(() => {});
    loadAssigned();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl p-5 bg-gradient-to-r from-[#2A004D] to-[#3B006A] text-white flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
            RIDER PARTNER
          </span>
          <h1 className="text-2xl font-extrabold mt-1">Rider Delivery Console</h1>
          <p className="text-xs text-white/80">
            Internet: {netOnline ? "Connected" : "Disconnected"} • Location: {locationActive ? "Active" : "Inactive"}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleDuty}
          className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
            online ? "bg-[#0C831F] text-white" : "bg-white text-[#2A004D]"
          }`}
        >
          {online ? "● ONLINE (Tap to End Shift)" : "○ OFFLINE (Tap to Go Online)"}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold">Assigned Runs</p>
          <p className="text-2xl font-extrabold text-gray-900 mt-1 tabular-nums">{orders.length}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold">Shift Status</p>
          <p className={`text-2xl font-extrabold mt-1 ${online ? "text-[#0C831F]" : "text-gray-400"}`}>
            {online ? "ONLINE" : "OFFLINE"}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold">On-Time Rate</p>
          <p className="text-2xl font-extrabold text-[#2A004D] mt-1">98.2%</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold">Target ETA</p>
          <p className="text-2xl font-extrabold text-[#E02458] mt-1">4 mins</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            Live Dispatch Offers ({online ? offers.length : 0})
          </h2>
          <button
            type="button"
            onClick={loadAssigned}
            className="px-3 py-1 rounded-full border border-gray-200 text-xs font-bold text-gray-700 hover:border-[#2A004D]"
          >
            Refresh
          </button>
        </div>

        {actionError && (
          <div className="mb-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">
            {actionError}
          </div>
        )}

        {!online ? (
          <div className="p-6 text-center bg-[#F7F7FA] rounded-xl text-sm text-gray-500">
            Go ONLINE to receive 30s dispatch offers.
          </div>
        ) : offers.length === 0 ? (
          <div className="p-6 text-center bg-[#F7F7FA] rounded-xl text-sm text-gray-500">
            No active dispatch offers right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offers.map((offer) => (
              <div key={offer.offer_id} className="border border-purple-200 bg-purple-50/40 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-gray-900">
                    Offer #{offer.offer_id} • Order #{offer.order_id}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                    30s TTL
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  Expires: {new Date(offer.expires_at).toLocaleTimeString()}
                </p>
                <button
                  type="button"
                  onClick={() => handleAcceptOffer(offer.offer_id)}
                  className="h-9 rounded-lg bg-[#2A004D] hover:bg-[#3B006A] text-white text-xs font-bold transition-colors"
                >
                  Accept Offer
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Ready Orders to Pick ({online ? availableOrders.length : 0})</h2>
          <button
            type="button"
            onClick={loadAssigned}
            className="px-3 py-1 rounded-full border border-gray-200 text-xs font-bold text-gray-700 hover:border-[#2A004D]"
          >
            Refresh
          </button>
        </div>

        {!online ? (
          <div className="p-6 text-center bg-[#F7F7FA] rounded-xl text-sm text-gray-500">
            Go ONLINE to see ready orders.
          </div>
        ) : availableOrders.length === 0 ? (
          <div className="p-6 text-center bg-[#F7F7FA] rounded-xl text-sm text-gray-500">
            No ready orders waiting for pickup right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableOrders.map((o) => (
              <div key={o.id} className="border border-gray-200 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-gray-900">Order #{o.id}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-green-50 text-[#0C831F] text-xs font-bold">
                    READY
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  {o.restaurant_name || "Restaurant"} → {o.delivery_address || "Customer"}
                </p>
                <button
                  type="button"
                  onClick={() => handleAcceptOrder(o.id)}
                  className="h-9 rounded-lg bg-[#E02458] hover:bg-[#2A004D] text-white text-xs font-bold transition-colors"
                >
                  Accept &amp; Pick Order
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Active Deliveries</h2>
          <button
            type="button"
            onClick={loadAssigned}
            className="px-3 py-1 rounded-full border border-gray-200 text-xs font-bold text-gray-700 hover:border-[#2A004D]"
          >
            Refresh
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="p-8 text-center bg-[#F7F7FA] rounded-xl text-sm text-gray-500">
            No active deliveries assigned right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {orders.map((o) => (
              <div key={o.id} className="border border-gray-200 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-gray-900">Order #{o.id}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#2A004D] text-xs font-bold">
                    {o.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{o.restaurant_name || "Restaurant"} → {o.delivery_address || "Customer"}</p>
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => handleStatus(o.id, "PICKED_UP")}
                    className="flex-1 h-9 rounded-lg bg-[#2A004D] text-white text-xs font-bold hover:bg-[#3B006A]"
                  >
                    Mark Picked Up
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatus(o.id, "DELIVERED")}
                    className="flex-1 h-9 rounded-lg bg-[#0C831F] text-white text-xs font-bold hover:opacity-90"
                  >
                    Mark Delivered
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
