export function PillFilter({ options = [], active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const isActive = active === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              isActive
                ? "bg-[#D94E28] text-white"
                : "bg-white text-stone-600 border border-stone-200 hover:bg-stone-100"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

