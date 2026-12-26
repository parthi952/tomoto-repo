export function StatCard({ label, value, tone = "default" }) {
  const tones = {
    default: "text-[#1C1C1A]",
    success: "text-[#1D7A46]",
    warning: "text-[#9A5B00]",
    primary: "text-[#A40507]",
  };

  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-[#E5E2DF] bg-white p-4">
      <span className="text-xs font-semibold text-[#5B403C]">{label}</span>
      <span className={`text-2xl font-bold tabular-nums ${tones[tone] || tones.default}`}>
        {value}
      </span>
    </div>
  );
}
