export function FilterSortBar({
  vegOnly,
  onToggleVeg,
  rating4Plus,
  onToggleRating,
  under20Mins,
  onToggleUnder20,
  offersOnly,
  onToggleOffers,
  sortBy,
  onSortChange,
}) {
  return (
    <section className="sticky top-[60px] z-20 bg-[#F7F7FA]/95 backdrop-blur py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={vegOnly}
          onClick={onToggleVeg}
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold transition-colors ${
            vegOnly ? "bg-green-50 border-green-700 text-green-700" : "bg-white border-gray-200 text-gray-800"
          }`}
        >
          <span>Veg Only</span>
          <span
            className={`w-8 h-4 rounded-full p-0.5 flex items-center transition-colors ${
              vegOnly ? "bg-green-700 justify-end" : "bg-gray-300 justify-start"
            }`}
          >
            <span className="w-3 h-3 rounded-full bg-white shadow-sm" />
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleRating}
          className={`px-3 py-1 rounded-full border text-xs font-bold transition-colors ${
            rating4Plus ? "bg-purple-50 border-purple-900 text-purple-900" : "bg-white border-gray-200 text-gray-800"
          }`}
        >
          ★ Rating 4.0+
        </button>

        <button
          type="button"
          onClick={onToggleUnder20}
          className={`px-3 py-1 rounded-full border text-xs font-bold transition-colors ${
            under20Mins ? "bg-purple-50 border-purple-900 text-purple-900" : "bg-white border-gray-200 text-gray-800"
          }`}
        >
          Under 20 Mins
        </button>

        <button
          type="button"
          onClick={onToggleOffers}
          className={`px-3 py-1 rounded-full border text-xs font-bold transition-colors ${
            offersOnly ? "bg-purple-50 border-purple-900 text-purple-900" : "bg-white border-gray-200 text-gray-800"
          }`}
        >
          Offers
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">Sort By:</span>
        <select
          aria-label="Sort dishes by"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="h-9 pl-3 pr-8 rounded-full bg-white border border-gray-200 text-xs font-bold text-gray-800 focus:outline-none focus:border-purple-900"
        >
          <option value="relevance">Relevance</option>
          <option value="delivery">Delivery Time</option>
          <option value="rating">Rating: High to Low</option>
          <option value="price-asc">Price: Low to High</option>
        </select>
      </div>
    </section>
  );
}
