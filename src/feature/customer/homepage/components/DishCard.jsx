export function DishCard({ dish, qty, onUpdateCart }) {
  return (
    <article className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        <img
          src={dish.image}
          alt={dish.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
        />
        {dish.discount && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#2A004D] text-white text-[11px] font-bold shadow-sm">
            {dish.discount}
          </span>
        )}
        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-white/95 text-gray-900 text-[11px] font-bold shadow-sm tabular-nums">
          {dish.eta} MINS
        </span>
      </div>

      <div className="p-3 flex flex-col flex-1 justify-between gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center justify-center w-4 h-4 rounded-sm border ${
                dish.isVeg ? "border-green-700" : "border-red-700"
              } bg-white shrink-0`}
            >
              <span className={`w-2 h-2 rounded-full ${dish.isVeg ? "bg-green-700" : "bg-red-700"}`} />
            </span>
            <span className="px-1.5 py-0.5 rounded bg-green-700 text-white text-[11px] font-bold tabular-nums">
              ★ {dish.rating.toFixed(1)}
            </span>
          </div>
          <h3 className="text-sm font-bold text-gray-900 truncate mt-1" title={dish.title}>
            {dish.title}
          </h3>
          <p className="text-xs text-gray-500 truncate">{dish.restaurant}</p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-sm font-bold text-gray-900">₹{dish.price}</span>
            <span className="text-xs text-gray-400 line-through">₹{dish.mrp}</span>
          </div>

          {qty === 0 ? (
            <button
              type="button"
              onClick={() => onUpdateCart(dish.id, 1)}
              className="h-8 px-4 rounded bg-white border border-[#FF3269] text-[#E02458] hover:bg-rose-50 text-xs font-bold transition-colors"
            >
              ADD
            </button>
          ) : (
            <div className="h-8 px-1.5 rounded bg-[#E02458] text-white inline-flex items-center gap-2 text-xs font-bold tabular-nums shadow-sm">
              <button type="button" onClick={() => onUpdateCart(dish.id, -1)} className="w-5 h-6">
                −
              </button>
              <span className="min-w-[14px] text-center">{qty}</span>
              <button type="button" onClick={() => onUpdateCart(dish.id, 1)} className="w-5 h-6">
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
