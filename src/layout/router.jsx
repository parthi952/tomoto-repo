import { useMemo, useState } from "react";
import { Button } from "../components/Button.jsx";
import { Card } from "../components/Card.jsx";
import { AdminDispatch } from "../feature/admin/AdminDispatch.jsx";
import { HomePage } from "../feature/customer/homepage/HomePage.jsx";
import { OrderPage } from "../feature/customer/orderpage/OrderPage.jsx";
import { PaymentPage } from "../feature/customer/paymentpage/PaymentPage.jsx";
import { Profile } from "../feature/Profile.jsx";
import { RiderConsole } from "../feature/rider/RiderConsole.jsx";
import { StoreConsole } from "../feature/store/StoreConsole.jsx";
import { getRestaurantMenu } from "../redux/apis/customerApi.js";
import { store } from "../redux/store.js";

export function AppRouter({ activeTab, onTabChange }) {
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState({});
  const [checkout, setCheckout] = useState(false);

  async function handleSelectRestaurant(restaurant) {
    setSelectedRestaurant(restaurant);
    setCart({});
    setCheckout(false);
    const items = await store.dispatch(getRestaurantMenu(restaurant.id)).catch(() => []);
    setMenu(items || []);
  }

  function updateQty(item, delta) {
    setCart((prev) => {
      const nextQty = (prev[item.id]?.quantity || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return { ...prev, [item.id]: { item, quantity: nextQty } };
    });
  }

  const cartItems = useMemo(
    () =>
      Object.values(cart).map(({ item, quantity }) => ({
        menu_item_id: item.id,
        quantity,
      })),
    [cart]
  );

  const cartTotal = useMemo(
    () =>
      Object.values(cart).reduce(
        (sum, { item, quantity }) => sum + Number(item.price) * quantity,
        0
      ),
    [cart]
  );

  if (activeTab === "profile") {
    return <Profile />;
  }

  if (activeTab === "orders") {
    return <OrderPage />;
  }

  if (activeTab === "store") {
    return <StoreConsole mode="orders" />;
  }

  if (activeTab === "add-product") {
    return <StoreConsole mode="add-product" />;
  }

  if (activeTab === "rider") {
    return <RiderConsole />;
  }

  if (activeTab === "admin") {
    return <AdminDispatch />;
  }

  if (checkout && selectedRestaurant) {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <Button variant="ghost" size="sm" onClick={() => setCheckout(false)}>
            ← Back to Menu
          </Button>
        </div>
        <PaymentPage
          restaurantId={selectedRestaurant.id}
          items={cartItems}
          total={cartTotal}
          onSuccess={() => {
            setCart({});
            setCheckout(false);
            setSelectedRestaurant(null);
            onTabChange?.("orders");
          }}
        />
      </div>
    );
  }

  if (selectedRestaurant) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">
              {selectedRestaurant.name}
            </h2>
            <p className="text-xs text-stone-500">
              {selectedRestaurant.cuisine_type} • {selectedRestaurant.address}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setSelectedRestaurant(null)}
          >
            ← All Restaurants
          </Button>
        </div>

        {menu.length === 0 ? (
          <p className="text-sm text-stone-400">No menu items available.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {menu.map((item) => {
              const qty = cart[item.id]?.quantity || 0;
              return (
                <Card
                  key={item.id}
                  title={item.name}
                  subtitle={item.category || "Menu"}
                  action={
                    <div className="flex items-center gap-2">
                      {qty > 0 && (
                        <>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => updateQty(item, -1)}
                          >
                            -
                          </Button>
                          <span className="text-sm font-medium">{qty}</span>
                        </>
                      )}
                      <Button size="sm" onClick={() => updateQty(item, 1)}>
                        +
                      </Button>
                    </div>
                  }
                >
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="mb-3 h-36 w-full rounded-xl object-cover"
                    />
                  )}
                  <p className="text-xs text-stone-500">{item.description}</p>
                  <p className="mt-2 text-sm font-semibold text-stone-900">
                    ${Number(item.price).toFixed(2)}
                  </p>
                </Card>
              );
            })}
          </div>
        )}

        {cartItems.length > 0 && (
          <div className="sticky bottom-4 flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-5 py-3.5 shadow-sm">
            <span className="text-sm font-semibold text-stone-900">
              {cartItems.length} item(s) • Total ${cartTotal.toFixed(2)}
            </span>
            <Button onClick={() => setCheckout(true)}>Proceed to Checkout</Button>
          </div>
        )}
      </div>
    );
  }

  return <HomePage onSelectRestaurant={handleSelectRestaurant} />;
}
