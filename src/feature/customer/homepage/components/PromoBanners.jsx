import { useState } from "react";

export function PromoBanners() {
  const [copiedCode, setCopiedCode] = useState("");

  const handleCopy = (code) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {}
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 1800);
  };

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-label="Promotional Offers">
      <div className="rounded-2xl p-5 bg-gradient-to-r from-[#2A004D] to-[#3B006A] text-white flex items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-col gap-2">
          <span className="inline-flex w-fit px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-bold">
            FIRST ORDER SPECIAL
          </span>
          <h3 className="text-xl font-extrabold">Flat ₹50 OFF on Biryani &amp; Combos</h3>
          <p className="text-xs text-white/85">Delivered hot in under 18 minutes.</p>
          <button
            type="button"
            onClick={() => handleCopy("TRYNEW")}
            className="w-fit px-3 py-1 rounded-lg bg-white text-[#2A004D] text-xs font-bold hover:bg-purple-50"
          >
            {copiedCode === "TRYNEW" ? "COPIED TRYNEW!" : "CODE: TRYNEW"}
          </button>
        </div>
      </div>

      <div className="rounded-2xl p-5 bg-gradient-to-r from-[#3B006A] to-[#E02458] text-white flex items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-col gap-2">
          <span className="inline-flex w-fit px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-bold">
            EVENING SNACK RUSH
          </span>
          <h3 className="text-xl font-extrabold">20% OFF on Parotta &amp; Filter Coffee</h3>
          <p className="text-xs text-white/90">Zero delivery fee on every order today.</p>
          <button
            type="button"
            onClick={() => handleCopy("SUPER20")}
            className="w-fit px-3 py-1 rounded-lg bg-white text-[#2A004D] text-xs font-bold hover:bg-rose-50"
          >
            {copiedCode === "SUPER20" ? "COPIED SUPER20!" : "CODE: SUPER20"}
          </button>
        </div>
      </div>
    </section>
  );
}
