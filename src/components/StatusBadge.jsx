export function StatusBadge({ children, tone = "neutral" }) {
  const tones = {
    success: "bg-[#E3F5EB] text-[#0F4D2A]",
    warning: "bg-[#FFF0D6] text-[#5C3600]",
    danger: "bg-[#FFDAD6] text-[#93000A]",
    secondary: "bg-[#FDB721] text-[#271900]",
    neutral: "bg-[#F0EDEA] text-[#1C1C1A]",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
        tones[tone] || tones.neutral
      }`}
    >
      {children}
    </span>
  );
}
