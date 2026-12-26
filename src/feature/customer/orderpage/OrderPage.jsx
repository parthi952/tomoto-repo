import { useEffect, useMemo, useState } from "react";
import {
  askOrderSupport,
  getCustomerOrders,
  getRestaurantOrders,
  getRiderOrders,
  updateOrderStatusApi,
} from "../../../redux/apis/orderApi.js";
import { store, useStore } from "../../../redux/store.js";

const WS_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/^http/, "ws");

const STATUS_TABS = ["ALL", "PLACED", "ACCEPTED", "READY", "PICKED_UP", "DELIVERED", "CANCELLED"];

const STATUS_STYLES = {
  PLACED: "bg-amber-50 text-amber-800 border-amber-200",
  ACCEPTED: "bg-purple-50 text-[#2A004D] border-purple-200",
  READY: "bg-blue-50 text-blue-700 border-blue-200",
  PICKED_UP: "bg-pink-50 text-[#E02458] border-pink-200",
  DELIVERED: "bg-green-50 text-[#0C831F] border-green-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

export function OrderPage() {
  const [status, setStatus] = useState("ALL");
  const [supportOrderId, setSupportOrderId] = useState(null);
  const [question, setQuestion] = useState("");
  const [supportReply, setSupportReply] = useState(null);
  const [error, setError] = useState("");
  const orders = useStore((s) => s.orders);
  const role = useStore((s) => s.role);
  const token = useStore((s) => s.token);
  const loading = useStore((s) => s.loading);

  async function loadOrders() {
    setError("");
    try {
      if (role === "customer") {
        await store.dispatch(getCustomerOrders(50, 0));
      } else if (role === "restaurant") {
        const data = await Promise.all(
          ["PLACED", "ACCEPTED", "READY"].map((st) =>
            store.dispatch(getRestaurantOrders(st, 50, 0)).catch(() => [])
          )
        );
        store.dispatch({ type: "SET_ORDERS", payload: data.flat() });
      } else if (role === "rider") {
        const data = await Promise.all(
          ["READY", "PICKED_UP", "DELIVERED"].map((st) =>
            store.dispatch(getRiderOrders(st, 50, 0)).catch(() => [])
          )
        );
        store.dispatch({ type: "SET_ORDERS", payload: data.flat() });
      }
    } catch (err) {
      setError(err.message || "Failed to load orders");
    }
  }

  useEffect(() => {
    loadOrders();
  }, [role]);

  useEffect(() => {
    if (!token || orders.length === 0) return undefined;
    const sockets = orders.slice(0, 10).map((o) => {
      const ws = new WebSocket(
        `${WS_URL}/restaurant/ws/orders/${o.id}?token=${encodeURIComponent(token)}`
      );
      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.status) {
            store.dispatch({
              type: "SET_ORDERS",
              payload: store.getState().orders.map((item) =>
                item.id === o.id ? { ...item, status: msg.status } : item
              ),
            });
          }
        } catch {
          // ignore malformed messages
        }
      };
      return ws;
    });
    return () => sockets.forEach((ws) => ws.close());
  }, [orders.length, token]);

  const filtered = useMemo(() => {
    if (status === "ALL") return orders;
    return orders.filter((o) => String(o.status || "").toUpperCase() === status);
  }, [orders, status]);

  async function handleCancel(orderId) {
    setError("");
    try {
      await store.dispatch(updateOrderStatusApi(orderId, "CANCELLED", role));
      loadOrders();
    } catch (err) {
      setError(err.message || "Could not cancel order");
    }
  }

  async function handleAskSupport(e) {
    e.preventDefault();
    if (!supportOrderId || !question.trim()) return;
    setError("");
    try {
      const reply = await store.dispatch(askOrderSupport(supportOrderId, question.trim()));
      setSupportReply(reply);
    } catch (err) {
      setSupportReply({ answer: err.message || "Support unavailable", tools_used: [] });
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#2A004D]">Orders</h1>
          <p className="text-xs text-gray-500">Live updates across your orders</p>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-[#2A004D] hover:bg-purple-50"
        >
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatus(tab)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              status === tab
                ? "bg-[#2A004D] text-white"
                : "bg-white border border-gray-200 text-gray-700 hover:border-[#2A004D]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-gray-200 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
          No orders found for {status}.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((o) => {
            const st = String(o.status || "PLACED").toUpperCase();
            return (
              <div
                key={o.id}
                className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-gray-900">Order #{o.id}</p>
                    <p className="text-xs text-gray-500 tabular-nums">
                      ₹{Number(o.total_amount ?? o.total ?? 0).toFixed(2)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      STATUS_STYLES[st] || "bg-gray-100 text-gray-700 border-gray-200"
                    }`}
                  >
                    {st}
                  </span>
                </div>

                {o.delivery_address && (
                  <p className="text-xs text-gray-500 truncate">{o.delivery_address}</p>
                )}

                <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                  {role === "customer" && ["PLACED", "ACCEPTED", "READY"].includes(st) && (
                    <button
                      type="button"
                      onClick={() => handleCancel(o.id)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSupportOrderId(o.id);
                      setSupportReply(null);
                      setQuestion("Where is my order?");
                    }}
                    className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-bold text-[#2A004D] hover:bg-purple-100"
                  >
                    Ask Support
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {supportOrderId && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleAskSupport}
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#2A004D]">
                AI Support — Order #{supportOrderId}
              </h3>
              <button
                type="button"
                onClick={() => setSupportOrderId(null)}
                className="text-xs font-bold text-gray-500 hover:text-gray-900"
              >
                Close
              </button>
            </div>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Where is my order? Why is it late?"
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm"
            />
            <button
              type="submit"
              className="h-10 rounded-xl bg-[#E02458] text-xs font-bold text-white hover:bg-[#2A004D]"
            >
              Ask AI Support
            </button>
            {supportReply && (
              <div className="rounded-xl bg-[#F7F7FA] border border-gray-200 p-3 text-xs text-gray-800">
                <p>{supportReply.answer}</p>
                {supportReply.tools_used?.length > 0 && (
                  <p className="mt-1.5 text-[10px] font-bold text-[#2A004D]">
                    Tools: {supportReply.tools_used.join(", ")}
                  </p>
                )}
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
