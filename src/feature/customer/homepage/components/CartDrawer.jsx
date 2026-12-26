export function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateCart,
  cookingNote,
  onCookingNoteChange,
  appliedCoupon,
  onToggleCoupon,
  itemTotal,
  platformFee,
  gstAmount,
  couponDiscount,
  grandTotal,
  selectedAddress,
  onPlaceOrder,
}) {
  if (!isOpen) return null;

  const totalItems = cartItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/45" onClick={onClose} />
      <aside className="relative z-10 w-full max-w-[400px] bg-[#F7F7FA] h-full flex flex-col shadow-2xl border-l border-gray-200">
        <div className="bg-white px-4 py-3 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Your Cart</h2>
            <p className="text-xs text-gray-500">
              {totalItems} {totalItems === 1 ? "item" : "items"} • Delivery in 18 mins
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700"
          >
            ✕
          </button>
        </div>

        <div className="bg-green-50 px-4 py-2 border-b border-green-200 text-green-700 text-xs font-bold">
          Free Superfast Delivery unlocked on this order!
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {cartItems.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
              <p className="text-sm font-bold text-gray-900">Your cart is empty</p>
              <p className="text-xs text-gray-500 mt-1">Add hot dishes from the menu to get started.</p>
            </div>
          ) : (
            <>
              <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
                {cartItems.map((item) => (
                  <div key={item.id} className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">{item.title}</p>
                      <p className="text-xs text-gray-500 tabular-nums">₹{item.price} each</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="h-8 px-1.5 rounded bg-[#E02458] text-white inline-flex items-center gap-2 text-xs font-bold tabular-nums">
                        <button type="button" onClick={() => onUpdateCart(item.id, -1)} className="w-4 h-5">
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button type="button" onClick={() => onUpdateCart(item.id, 1)} className="w-4 h-5">
                          +
                        </button>
                      </div>
                      <span className="text-sm font-bold text-gray-900 tabular-nums w-12 text-right">
                        ₹{item.price * item.qty}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-gray-200 rounded-xl p-3">
                <label htmlFor="cooking-note" className="text-xs font-bold text-gray-900 block mb-1.5">
                  Add cooking instructions
                </label>
                <input
                  id="cooking-note"
                  type="text"
                  value={cookingNote}
                  onChange={(e) => onCookingNoteChange(e.target.value)}
                  placeholder="e.g., Less spicy salna, extra raita please"
                  className="w-full rounded border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-purple-900"
                />
              </div>

              <div className="bg-white border border-gray-200 rounded-xl p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    {appliedCoupon ? `Coupon ${appliedCoupon} applied` : "Apply Coupon"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {appliedCoupon ? `You saved ₹${couponDiscount}!` : "Save up to ₹50 with TRYNEW"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleCoupon}
                  className="px-3 py-1 rounded border border-[#2A004D] text-[#2A004D] text-xs font-bold hover:bg-purple-50"
                >
                  {appliedCoupon ? "Remove" : "Apply"}
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl p-3 flex flex-col gap-2 text-xs">
                <h3 className="text-sm font-bold text-gray-900">Bill Summary</h3>
                <div className="flex justify-between text-gray-600 tabular-nums">
                  <span>Item Total</span>
                  <span>₹{itemTotal}</span>
                </div>
                <div className="flex justify-between text-gray-600 tabular-nums">
                  <span>Delivery Fee</span>
                  <span className="text-green-700 font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-gray-600 tabular-nums">
                  <span>Platform Fee</span>
                  <span>₹{platformFee}</span>
                </div>
                <div className="flex justify-between text-gray-600 tabular-nums">
                  <span>GST &amp; Restaurant Charges</span>
                  <span>₹{gstAmount}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-green-700 tabular-nums">
                    <span>Coupon Discount ({appliedCoupon})</span>
                    <span>−₹{couponDiscount}</span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-2 mt-1 flex justify-between text-sm font-bold text-gray-900 tabular-nums">
                  <span>To Pay</span>
                  <span>₹{grandTotal}</span>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="bg-white border-t border-gray-200 p-4 flex flex-col gap-3">
          <div className="text-xs">
            <p className="font-bold text-gray-900 truncate">Delivering to {selectedAddress.label}</p>
            <p className="text-gray-500 truncate">{selectedAddress.detail}</p>
          </div>
          <button
            type="button"
            disabled={cartItems.length === 0}
            onClick={onPlaceOrder}
            className="w-full h-11 rounded-xl bg-[#E02458] hover:bg-[#2A004D] disabled:opacity-50 text-white text-sm font-bold shadow-sm transition-colors tabular-nums"
          >
            Place Order • ₹{grandTotal} →
          </button>
        </div>
      </aside>
    </div>
  );
}
