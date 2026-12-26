import { useEffect, useState } from "react";
import { getRestaurantOrders, updateOrderStatusApi } from "../../redux/apis/orderApi.js";
import { addMenuItem, getRestaurantMenuItems } from "../../redux/apis/restaurantApi.js";
import { store, useStore } from "../../redux/store.js";

const WS_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/^http/, "ws");

const QUEUE_TABS = ["PLACED", "ACCEPTED", "READY"];

const CATEGORY_OPTIONS = ["Mains", "Starters", "Biryani", "Bakery", "Drinks", "Desserts", "Combos"];

export function StoreConsole({ mode = "orders" }) {
  const user = useStore((s) => s.profile);
  const token = useStore((s) => s.token);
  const [status, setStatus] = useState("PLACED");
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Mains");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");

  async function loadOrders(targetStatus = status) {
    setError("");
    try {
      const data = await store.dispatch(getRestaurantOrders(targetStatus, 50, 0));
      setOrders(data || []);
    } catch (err) {
      setError(err.message || "Failed to load orders");
    }
  }

  async function loadMenu() {
    setError("");
    try {
      const data = await store.dispatch(getRestaurantMenuItems());
      setMenuItems(data || []);
    } catch (err) {
      setError(err.message || "Failed to load menu");
    }
  }

  useEffect(() => {
    if (mode === "add-product") {
      loadMenu();
      return undefined;
    }
    loadOrders(status);
    if (!user?.id || !token) return undefined;
    const ws = new WebSocket(
      `${WS_URL}/restaurant/ws/restaurant/${user.id}?token=${encodeURIComponent(token)}`
    );
    ws.onmessage = () => loadOrders(status);
    return () => ws.close();
  }, [mode, status, user?.id, token]);

  async function handleAdvance(orderId, nextStatus) {
    setError("");
    setNotice("");
    try {
      await store.dispatch(updateOrderStatusApi(orderId, nextStatus, "restaurant"));
      setNotice(`Order #${orderId} updated to ${nextStatus}`);
      loadOrders(status);
    } catch (err) {
      setError(err.message || "Could not update order");
    }
  }

  async function handleAddProduct(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      await store.dispatch(
        addMenuItem({
          name: name.trim(),
          price: Number(price),
          category: category || null,
          image_url: imageUrl.trim() || null,
          description: description.trim() || null,
        })
      );
      setName("");
      setPrice("");
      setImageUrl("");
      setDescription("");
      setShowAddForm(false);
      setNotice("Menu item added.");
      loadMenu();
    } catch (err) {
      setError(err.message || "Failed to add menu item");
    }
  }

  if (mode === "add-product") {
    const grouped = menuItems.reduce((acc, item) => {
      const cat = item.category || "Menu";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});

    return (
      <div className="flex flex-col gap-5">
        <div className="rounded-2xl p-5 bg-gradient-to-r from-[#2A004D] to-[#E02458] text-white flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
              KITCHEN MENU
            </span>
            <h1 className="text-2xl font-extrabold mt-1">Products &amp; Pricing</h1>
            <p className="text-xs text-white/85">{menuItems.length} active dishes in your store</p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="px-4 py-2 rounded-full bg-white text-[#2A004D] text-xs font-bold hover:bg-purple-50"
          >
            {showAddForm ? "Close Form" : "+ Add Dish"}
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
            {error}
          </div>
        )}
        {notice && (
          <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-xs font-bold text-[#0C831F]">
            {notice}
          </div>
        )}

        {showAddForm && (
          <form
            onSubmit={handleAddProduct}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <input
              type="text"
              placeholder="Dish name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm"
            />
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="Price (₹)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm bg-white"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="url"
              placeholder="Image URL (optional)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm"
            />
            <input
              type="text"
              placeholder="Short description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="sm:col-span-2 h-10 rounded-xl border border-gray-200 px-3 text-sm"
            />
            <button
              type="submit"
              className="sm:col-span-2 h-10 rounded-xl bg-[#2A004D] hover:bg-[#E02458] text-white text-xs font-bold transition-colors"
            >
              Save Dish
            </button>
          </form>
        )}

        {Object.keys(grouped).length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
            No menu items yet. Click &quot;+ Add Dish&quot; to add your first item.
          </div>
        ) : (
          Object.entries(grouped).map(([cat, items]) => (
            <div key={cat} className="flex flex-col gap-3">
              <h2 className="text-base font-extrabold text-[#2A004D]">{cat}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-gray-200 bg-white p-3 shadow-sm flex flex-col gap-2"
                  >
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-24 w-full rounded-xl object-cover"
                      />
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-extrabold text-gray-900 line-clamp-2">{item.name}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          item.is_available
                            ? "bg-green-50 text-[#0C831F]"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {item.is_available ? "ON" : "OFF"}
                      </span>
                    </div>
                    <p className="text-sm font-black text-[#2A004D] tabular-nums">
                      ₹{Number(item.price).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl p-5 bg-gradient-to-r from-[#2A004D] to-[#3B006A] text-white flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
            RESTAURANT PARTNER
          </span>
          <h1 className="text-2xl font-extrabold mt-1">Kitchen Order Queue</h1>
          <p className="text-xs text-purple-100">
            Accept orders, mark READY to trigger automatic rider dispatch.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadOrders(status)}
          className="px-4 py-2 rounded-full bg-white text-[#2A004D] text-xs font-bold hover:bg-purple-50"
        >
          Refresh Queue
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUEUE_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatus(tab)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
              status === tab
                ? "bg-[#E02458] text-white"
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
      {notice && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-xs font-bold text-[#0C831F]">
          {notice}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
          No {status} orders in your queue.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {orders.map((o) => {
            const st = String(o.status || "").toUpperCase();
            return (
              <div
                key={o.id}
                className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm flex flex-col gap-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-extrabold text-gray-900">Order #{o.id}</p>
                    <p className="text-xs text-gray-500 tabular-nums">
                      Customer #{o.customer_id} • ₹{Number(o.total_amount ?? 0).toFixed(2)}
                    </p>
                  </div>
                  <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-[#2A004D]">
                    {st}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                  {st === "PLACED" && (
                    <button
                      type="button"
                      onClick={() => handleAdvance(o.id, "ACCEPTED")}
                      className="flex-1 h-9 rounded-lg bg-[#2A004D] text-white text-xs font-bold hover:bg-[#3B006A]"
                    >
                      Accept Order
                    </button>
                  )}
                  {st === "ACCEPTED" && (
                    <button
                      type="button"
                      onClick={() => handleAdvance(o.id, "READY")}
                      className="flex-1 h-9 rounded-lg bg-[#0C831F] text-white text-xs font-bold hover:opacity-90"
                    >
                      Mark READY (Dispatch)
                    </button>
                  )}
                  {["PLACED", "ACCEPTED", "READY"].includes(st) && (
                    <button
                      type="button"
                      onClick={() => handleAdvance(o.id, "CANCELLED")}
                      className="h-9 px-3 rounded-lg border border-red-200 text-red-700 text-xs font-bold hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
