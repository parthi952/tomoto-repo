import { useEffect, useMemo, useState } from "react";
import { createApiOrder } from "../../../redux/apis/orderApi.js";
import { browseRestaurants, getRestaurantMenu } from "../../../redux/apis/customerApi.js";
import { store, useStore } from "../../../redux/store.js";
import { CartDrawer } from "./components/CartDrawer.jsx";
import { CategoryStrip } from "./components/CategoryStrip.jsx";
import { DishCard } from "./components/DishCard.jsx";
import { FilterSortBar } from "./components/FilterSortBar.jsx";
import { LiveTrackingView } from "./components/LiveTrackingView.jsx";
import { PromoBanners } from "./components/PromoBanners.jsx";

const WS_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/^http/, "ws");

const ORDER_STEPS = [
  { key: "PLACED", title: "Order Placed", time: "Live", desc: "Order received — awaiting payment confirmation", etaLeft: 18, riderProgress: 0.05 },
  { key: "ACCEPTED", title: "Accepted", time: "Live", desc: "Kitchen is preparing your order", etaLeft: 14, riderProgress: 0.25 },
  { key: "READY", title: "Ready", time: "Live", desc: "Packed and queued for nearest rider", etaLeft: 10, riderProgress: 0.5 },
  { key: "PICKED_UP", title: "Picked Up", time: "Live", desc: "Rider is on the way to you", etaLeft: 4, riderProgress: 0.8 },
  { key: "DELIVERED", title: "Delivered", time: "Live", desc: "Order delivered. Enjoy!", etaLeft: 0, riderProgress: 1.0 },
];

const DEFAULT_ADDRESS = {
  id: "home",
  label: "Saved Address",
  detail: "Using your saved delivery address",
};

function makeIdempotencyKey() {
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const NON_VEG_KEYWORDS = /\b(chicken|mutton|beef|pork|fish|prawn|shrimp|egg|meat|lamb|crab|tandoori|non[-\s]?veg|bbq)\b/i;

function inferIsVeg(item) {
  if (typeof item.is_veg === "boolean") return item.is_veg;
  const text = `${item.name || ""} ${item.description || ""}`;
  return !NON_VEG_KEYWORDS.test(text);
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}

function getRestaurantEta(restaurantId, distanceKm = null) {
  if (distanceKm !== null && Number.isFinite(distanceKm)) {
    return Math.max(8, Math.min(60, Math.ceil((distanceKm / 25) * 60) + 10));
  }
  return 12 + ((Number(restaurantId) * 7) % 19); // 12–30 mins
}

function getDishDiscount(itemId) {
  const mod = Number(itemId) % 3;
  if (mod === 0) return "20% OFF";
  if (mod === 1) return "₹40 OFF";
  return "";
}

export function HomePage() {
  const token = useStore((s) => s.token);
  const profile = useStore((s) => s.profile);
  const [activeView, setActiveView] = useState("shop");
  const [dishes, setDishes] = useState([]);
  const [restaurantsList, setRestaurantsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [trackingStage, setTrackingStage] = useState(0);

  const [cart, setCart] = useState({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cookingNote, setCookingNote] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [vegOnly, setVegOnly] = useState(false);
  const [rating4Plus, setRating4Plus] = useState(false);
  const [under20Mins, setUnder20Mins] = useState(false);
  const [offersOnly, setOffersOnly] = useState(false);
  const [sortBy, setSortBy] = useState("relevance");
  const [userLocation, setUserLocation] = useState(null);
  const [locStatus, setLocStatus] = useState("idle");

  function detectLocation() {
    if (!("geolocation" in navigator)) {
      setLocStatus("unavailable");
      return;
    }
    setLocStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocStatus("active");
      },
      () => {
        setLocStatus("denied");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  }

  useEffect(() => {
    detectLocation();
  }, []);

  useEffect(() => {
    if (!userLocation && profile?.latitude != null && profile?.longitude != null) {
      setUserLocation({ lat: Number(profile.latitude), lng: Number(profile.longitude) });
      setLocStatus("profile");
    }
  }, [profile?.latitude, profile?.longitude, userLocation]);

  const activeAddress = {
    id: "home",
    label: profile?.address ? "Home" : DEFAULT_ADDRESS.label,
    detail: profile?.address || DEFAULT_ADDRESS.detail,
  };

  useEffect(() => {
    let cancelled = false;
    async function loadLiveMenu() {
      setLoading(true);
      setError("");
      try {
        const restaurants = await store.dispatch(browseRestaurants("", 200, 0));
        if (!cancelled) setRestaurantsList(restaurants || []);
        const menus = await Promise.all(
          (restaurants || []).map(async (r) => {
            const items = await store.dispatch(getRestaurantMenu(r.id)).catch(() => []);
            const restLat = r.latitude != null ? Number(r.latitude) : null;
            const restLng = r.longitude != null ? Number(r.longitude) : null;
            const eta = getRestaurantEta(r.id);
            return (items || []).map((item) => ({
              id: item.id,
              restaurantId: r.id,
              title: item.name,
              restaurant: r.name,
              cuisine: (r.cuisine_type || "").toLowerCase(),
              category: (item.category || r.cuisine_type || "all").trim().toLowerCase(),
              restaurantLat: restLat,
              restaurantLng: restLng,
              price: Number(item.price),
              mrp: Math.round(Number(item.price) * 1.2),
              discount: getDishDiscount(item.id),
              eta,
              rating: Number(r.rating || 4.5),
              isVeg: inferIsVeg(item),
              image: item.image_url || "https://via.placeholder.com/400x300?text=Dish",
            }));
          })
        );
        if (!cancelled) setDishes(menus.flat());
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load live menu");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadLiveMenu();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!activeOrderId || !token) return undefined;
    const ws = new WebSocket(
      `${WS_URL}/restaurant/ws/orders/${activeOrderId}?token=${encodeURIComponent(token)}`
    );
    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        const idx = ORDER_STEPS.findIndex((s) => s.key === String(msg.status || "").toUpperCase());
        if (idx !== -1) setTrackingStage(idx);
      } catch {
        // ignore malformed event
      }
    };
    return () => ws.close();
  }, [activeOrderId, token]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(dishes.map((d) => d.category))).filter(Boolean);
    return [
      { id: "all", name: "All", image: dishes[0]?.image || "https://via.placeholder.com/100" },
      ...unique.map((cat) => ({
        id: cat,
        name: cat.charAt(0).toUpperCase() + cat.slice(1),
        image: dishes.find((d) => d.category === cat)?.image || "https://via.placeholder.com/100",
      })),
    ];
  }, [dishes]);

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => {
          const dish = dishes.find((d) => String(d.id) === String(id));
          return dish ? { ...dish, qty } : null;
        })
        .filter(Boolean),
    [cart, dishes]
  );

  const updateCart = (dishId, delta) => {
    setError("");
    setCart((prev) => {
      if (delta > 0) {
        const incoming = dishes.find((d) => d.id === dishId);
        const existingDishId = Object.keys(prev)[0];
        const existing = existingDishId
          ? dishes.find((d) => String(d.id) === String(existingDishId))
          : null;
        if (existing && incoming && existing.restaurantId !== incoming.restaurantId) {
          setError(`Your cart has items from ${existing.restaurant}. Clear cart to switch restaurants.`);
          return prev;
        }
      }
      const nextQty = (prev[dishId] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[dishId];
        return copy;
      }
      return { ...prev, [dishId]: nextQty };
    });
  };

  const totalItems = useMemo(() => cartItems.reduce((sum, i) => sum + i.qty, 0), [cartItems]);
  const itemTotal = useMemo(() => cartItems.reduce((sum, i) => sum + i.price * i.qty, 0), [cartItems]);
  const platformFee = totalItems > 0 ? 5 : 0;
  const gstAmount = totalItems > 0 ? Math.round(itemTotal * 0.05) : 0;
  const couponDiscount = appliedCoupon === "TRYNEW" ? Math.min(50, Math.round(itemTotal * 0.15)) : 0;
  const grandTotal = Math.max(0, itemTotal + platformFee + gstAmount - couponDiscount);

  const dishesWithDistance = useMemo(() => {
    if (!userLocation) return dishes;
    return dishes.map((d) => {
      if (d.restaurantLat == null || d.restaurantLng == null) {
        return { ...d, distanceKm: null };
      }
      const distanceKm = haversineKm(
        userLocation.lat,
        userLocation.lng,
        d.restaurantLat,
        d.restaurantLng
      );
      return {
        ...d,
        distanceKm,
        eta: getRestaurantEta(d.restaurantId, distanceKm),
      };
    });
  }, [dishes, userLocation]);

  const matchingRestaurants = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return restaurantsList.filter((r) => {
      const hay = `${r.name || ""} ${r.cuisine_type || ""} ${r.address || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [restaurantsList, search]);

  const filteredDishes = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = dishesWithDistance.filter((d) => {
      if (selectedCategory !== "all" && d.category !== selectedCategory) return false;
      if (vegOnly && !d.isVeg) return false;
      if (rating4Plus && d.rating < 4.0) return false;
      if (under20Mins && d.eta > 20) return false;
      if (offersOnly && !d.discount) return false;
      if (q) {
        const haystack = `${d.title} ${d.restaurant} ${d.category} ${d.cuisine || ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "relevance" && userLocation) {
      list = [...list].sort((a, b) => {
        const distA = a.distanceKm ?? Number.POSITIVE_INFINITY;
        const distB = b.distanceKm ?? Number.POSITIVE_INFINITY;
        if (distA !== distB) return distA - distB;
        return b.rating - a.rating;
      });
    }
    if (sortBy === "delivery") list = [...list].sort((a, b) => a.eta - b.eta);
    if (sortBy === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    return list;
  }, [dishesWithDistance, selectedCategory, vegOnly, rating4Plus, under20Mins, offersOnly, sortBy, search, userLocation]);

  async function handlePlaceOrder() {
    if (cartItems.length === 0) return;
    setError("");
    const restaurantId = cartItems[0].restaurantId;
    try {
      const created = await store.dispatch(
        createApiOrder(
          {
            restaurant_id: restaurantId,
            delivery_address: activeAddress.detail,
            items: cartItems.map((i) => ({ menu_item_id: i.id, quantity: i.qty })),
          },
          makeIdempotencyKey()
        )
      );
      setActiveOrderId(created.id || created.order_id);
      setTrackingStage(0);
      setCart({});
      setIsCartOpen(false);
      setActiveView("tracking");
    } catch (err) {
      setError(err.message || "Failed to place order");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 border border-gray-200 shadow-sm">
        <div className="flex-1 min-w-[220px]">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search biryani, dosa, restaurants..."
            className="w-full h-10 rounded-xl border border-gray-200 bg-[#F7F7FA] px-4 text-sm focus:border-[#2A004D] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={detectLocation}
            className={`px-3 py-2 rounded-xl border text-xs font-bold transition-colors ${
              userLocation
                ? "border-green-200 bg-green-50 text-[#0C831F]"
                : "border-gray-200 bg-white text-gray-700 hover:border-[#2A004D]"
            }`}
          >
            {locStatus === "loading"
              ? "Locating..."
              : userLocation
              ? "Nearby First"
              : "Use Location"}
          </button>
          <button
            type="button"
            onClick={() => setActiveView(activeView === "tracking" ? "shop" : "tracking")}
            className="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#2A004D] hover:bg-purple-50"
          >
            {activeView === "tracking" ? "Back to Menu" : activeOrderId ? `Track #${activeOrderId}` : "Track Order"}
          </button>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#E02458] hover:bg-[#2A004D] text-white text-xs font-bold tabular-nums transition-colors"
          >
            {totalItems > 0 ? `${totalItems} item(s) • ₹${itemTotal}` : "Cart"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
          {error}
        </div>
      )}

      {activeView === "shop" ? (
        <>
          <CategoryStrip
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
          <PromoBanners />
          <FilterSortBar
            vegOnly={vegOnly}
            onToggleVeg={() => setVegOnly(!vegOnly)}
            rating4Plus={rating4Plus}
            onToggleRating={() => setRating4Plus(!rating4Plus)}
            under20Mins={under20Mins}
            onToggleUnder20={() => setUnder20Mins(!under20Mins)}
            offersOnly={offersOnly}
            onToggleOffers={() => setOffersOnly(!offersOnly)}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
          <section aria-label="Dish Menu">
            {matchingRestaurants.length > 0 && (
              <div className="mb-5">
                <h2 className="text-base font-extrabold text-[#2A004D] mb-2">
                  Matching Restaurants ({matchingRestaurants.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {matchingRestaurants.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-extrabold text-gray-900">{r.name}</p>
                        <p className="text-xs text-gray-500">
                          {r.cuisine_type || "Restaurant"} • {r.address}
                        </p>
                      </div>
                      <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-bold text-[#0C831F]">
                        ★ {Number(r.rating || 0).toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-gray-900">Hot &amp; Ready in Minutes</h2>
              <span className="text-xs font-semibold text-gray-500 tabular-nums">
                {loading ? "Loading..." : `${filteredDishes.length} dishes`}
              </span>
            </div>
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <div key={idx} className="h-56 rounded-2xl bg-gray-200 animate-pulse" />
                ))}
              </div>
            ) : filteredDishes.length === 0 ? (
              <div className="rounded-2xl bg-white border border-gray-200 p-10 text-center text-sm text-gray-500">
                No dishes match your filters.
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 items-stretch">
                {filteredDishes.map((dish) => (
                  <DishCard key={dish.id} dish={dish} qty={cart[dish.id] || 0} onUpdateCart={updateCart} />
                ))}
              </div>
            )}
          </section>
        </>
      ) : (
        <LiveTrackingView
          steps={ORDER_STEPS}
          trackingStage={trackingStage}
          onStageChange={setTrackingStage}
          selectedAddress={activeAddress}
          onBackToShop={() => setActiveView("shop")}
          orderId={activeOrderId}
        />
      )}

      {activeView === "shop" && totalItems > 0 && !isCartOpen && (
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-6 rounded-2xl bg-[#0C831F] px-6 py-3 text-white shadow-xl hover:opacity-95"
        >
          <span className="text-xs font-extrabold tabular-nums">
            {totalItems} item(s) • ₹{itemTotal}
          </span>
          <span className="text-xs font-extrabold">View Cart →</span>
        </button>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateCart={updateCart}
        cookingNote={cookingNote}
        onCookingNoteChange={setCookingNote}
        appliedCoupon={appliedCoupon}
        onToggleCoupon={() => setAppliedCoupon(appliedCoupon ? "" : "TRYNEW")}
        itemTotal={itemTotal}
        platformFee={platformFee}
        gstAmount={gstAmount}
        couponDiscount={couponDiscount}
        grandTotal={grandTotal}
        selectedAddress={activeAddress}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
