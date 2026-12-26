import { useEffect, useState } from "react";
import { getAdminRestaurants, getAvailableRiders } from "../../redux/apis/adminApi.js";
import { apiRequest } from "../../redux/apis/client.js";
import { store } from "../../redux/store.js";

export function AdminDispatch() {
  const [restaurants, setRestaurants] = useState([]);
  const [riders, setRiders] = useState([]);
  const [orderId, setOrderId] = useState("");
  const [riderId, setRiderId] = useState("");
  const [message, setMessage] = useState("");

  async function loadData() {
    store.dispatch(getAdminRestaurants()).then((d) => setRestaurants(d || [])).catch(() => {});
    store.dispatch(getAvailableRiders()).then((d) => setRiders(d || [])).catch(() => {});
  }

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 5000);
    return () => clearInterval(timer);
  }, []);

  async function handleAssign(e) {
    e.preventDefault();
    setMessage("");
    if (!orderId || !riderId) return;
    try {
      const res = await apiRequest(`/admin/orders/${orderId}/assign-rider/${riderId}`, {
        method: "PATCH",
        token: store.getState().token,
      });
      setMessage(`Assigned Rider #${res.rider_id} to Order #${res.order_id}`);
      setOrderId("");
      setRiderId("");
      loadData();
    } catch (err) {
      setMessage(err.message || "Assignment failed");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl p-5 bg-gradient-to-r from-[#2A004D] to-[#E02458] text-white flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
            ADMIN CONTROL CENTER
          </span>
          <h1 className="text-2xl font-extrabold mt-1">Admin Dispatch Dashboard</h1>
          <p className="text-xs text-white/85">Live restaurant hubs, available riders, and instant order dispatch.</p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="px-4 py-2 rounded-full bg-white text-[#2A004D] text-xs font-bold hover:bg-purple-50"
        >
          Refresh Live Data
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold">Total Restaurants</p>
          <p className="text-2xl font-extrabold text-gray-900 mt-1 tabular-nums">{restaurants.length}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold">Open Hubs</p>
          <p className="text-2xl font-extrabold text-[#0C831F] mt-1 tabular-nums">
            {restaurants.filter((r) => r.is_open).length}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold">Available Riders</p>
          <p className="text-2xl font-extrabold text-[#2A004D] mt-1 tabular-nums">{riders.length}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold">Dispatch SLA</p>
          <p className="text-2xl font-extrabold text-[#E02458] mt-1">&lt; 30s</p>
        </div>
      </div>

      <form
        onSubmit={handleAssign}
        className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-end gap-3"
      >
        <div className="flex-1 min-w-[160px]">
          <label className="text-xs font-bold text-gray-700 block mb-1">Ready Order ID</label>
          <input
            type="number"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="e.g. 4008"
            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm"
          />
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="text-xs font-bold text-gray-700 block mb-1">Select Available Rider</label>
          <select
            value={riderId}
            onChange={(e) => setRiderId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm bg-white"
          >
            <option value="">Choose rider...</option>
            {riders.map((r) => (
              <option key={r.id} value={r.id}>
                #{r.id} — {r.name} ({r.vehicle_type})
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="h-10 px-5 rounded-lg bg-[#E02458] hover:bg-[#2A004D] text-white text-xs font-bold transition-colors"
        >
          Assign Rider
        </button>
        {message && <p className="w-full text-xs font-bold text-[#2A004D] mt-1">{message}</p>}
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-3">Available Riders ({riders.length})</h2>
          <div className="divide-y divide-gray-100">
            {riders.map((r) => (
              <div key={r.id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <p className="font-bold text-gray-900">
                    #{r.id} {r.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {r.vehicle_type} • {r.phone}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-green-50 text-[#0C831F] text-xs font-bold">
                  ONLINE
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-3">Restaurant Hubs ({restaurants.length})</h2>
          <div className="divide-y divide-gray-100">
            {restaurants.map((r) => (
              <div key={r.id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <p className="font-bold text-gray-900">
                    #{r.id} {r.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {r.cuisine_type} • ★ {r.rating}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    r.is_open ? "bg-green-50 text-[#0C831F]" : "bg-red-50 text-red-700"
                  }`}
                >
                  {r.is_open ? "OPEN" : "CLOSED"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
