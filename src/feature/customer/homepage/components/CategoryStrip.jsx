import { useRef } from "react";

export function CategoryStrip({ categories, selectedCategory, onSelectCategory }) {
  const stripRef = useRef(null);

  const scrollBy = (dir) => {
    stripRef.current?.scrollBy({ left: dir * 280, behavior: "smooth" });
  };

  return (
    <section aria-label="Food Categories">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-gray-900">What&apos;s on your mind?</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Scroll categories left"
            className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:border-purple-900"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Scroll categories right"
            className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:border-purple-900"
          >
            ›
          </button>
        </div>
      </div>

      <div ref={stripRef} className="flex items-center gap-4 overflow-x-auto pb-1">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`shrink-0 w-[124px] p-2 rounded-2xl border flex flex-col items-center gap-2 transition-colors ${
                isActive
                  ? "bg-purple-50 border-purple-900 text-purple-900"
                  : "bg-white border-gray-200 text-gray-900 hover:border-purple-900"
              }`}
            >
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100">
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
              </div>
              <span className="text-xs font-bold whitespace-nowrap">{cat.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
