import { useEffect, useMemo, useState } from "react";
import { askOrderSupport, getOrderTrackUrl } from "../../../../redux/apis/orderApi.js";
import { store } from "../../../../redux/store.js";

export function LiveTrackingView({
  steps,
  trackingStage,
  onStageChange,
  selectedAddress,
  onBackToShop,
  orderId = null,
}) {
  const currentStep = steps[trackingStage];
  const [liveData, setLiveData] = useState(null);
  const [question, setQuestion] = useState("");
  const [supportReply, setSupportReply] = useState(null);
  const [supportLoading, setSupportLoading] = useState(false);

  useEffect(() => {
    if (!orderId) return undefined;
    const source = new EventSource(getOrderTrackUrl(orderId));
    source.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        setLiveData(parsed);
      } catch {
        // ignore malformed SSE chunk
      }
    };
    return () => source.close();
  }, [orderId]);

  async function handleAskSupport(e) {
    e.preventDefault();
    if (!orderId || !question.trim()) return;
    setSupportLoading(true);
    try {
      const res = await store.dispatch(askOrderSupport(orderId, question.trim()));
      setSupportReply(res);
    } catch (err) {
      setSupportReply({ delay_reason: "ERROR", answer: err.message });
    } finally {
      setSupportLoading(false);
    }
  }

  const riderPos = useMemo(() => {
    const p = currentStep.riderProgress;
    if (p <= 0.35) {
      const t = p / 0.35;
      return { x: 110 + (230 - 110) * t, y: 300 + (230 - 300) * t };
    }
    if (p <= 0.7) {
      const t = (p - 0.35) / 0.35;
      return { x: 230 + (360 - 230) * t, y: 230 + (190 - 230) * t };
    }
    const t = (p - 0.7) / 0.3;
    return { x: 360 + (490 - 360) * t, y: 190 + (110 - 190) * t };
  }, [currentStep]);

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-white border border-gray-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToShop}
            className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-800"
          >
            ← Back to Shop
          </button>
          <span className="px-2.5 py-1 rounded-full bg-purple-50 text-[#2A004D] text-xs font-bold">
            LIVE TRACKING
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {steps.map((step, idx) => (
            <button
              key={step.key}
              type="button"
              onClick={() => onStageChange(idx)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                trackingStage === idx
                  ? "bg-[#2A004D] text-white"
                  : "bg-gray-100 text-gray-800 hover:bg-purple-50"
              }`}
            >
              {idx + 1}. {step.title}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm flex flex-col min-h-[480px]">
          <div className="px-5 py-3 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {liveData?.eta_minutes != null
                  ? `Arriving in ${liveData.eta_minutes} mins (Live)`
                  : currentStep.etaLeft === 0
                  ? "Order Delivered!"
                  : `Arriving in ${currentStep.etaLeft} mins`}
              </h2>
              <p className="text-xs text-gray-500">
                Order #{orderId || "TL-4829"} • Amman Mess → {selectedAddress.label}
                {liveData?.status ? ` • Status: ${liveData.status}` : ""}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-bold">
              {liveData?.status || currentStep.title}
            </span>
          </div>

          <div className="relative flex-1 bg-[#F7F7FA] overflow-hidden">
            <svg viewBox="0 0 600 420" className="w-full h-full object-cover" aria-label="Live delivery route map">
              <rect x="0" y="0" width="600" height="420" fill="#F7F7FA" />
              <path d="M 0 150 L 600 150 M 0 285 L 600 285 M 195 0 L 195 420 M 390 0 L 390 420" stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" />
              <path
                d="M 110 300 L 230 230 L 360 190 L 490 110"
                fill="none"
                stroke="#F0DBFF"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 110 300 L 230 230 L 360 190 L 490 110"
                fill="none"
                stroke="#2A004D"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="8 8"
              />
              <g transform="translate(110, 300)">
                <circle r="18" fill="#2A004D" />
                <circle r="7" fill="#FFFFFF" />
              </g>
              <g transform="translate(490, 110)">
                <circle r="18" fill="#0C831F" />
                <circle r="7" fill="#FFFFFF" />
              </g>
              <g transform={`translate(${riderPos.x}, ${riderPos.y})`} style={{ transition: "transform 400ms ease-out" }}>
                <circle r="22" fill="#FF3269" opacity="0.2" />
                <circle r="15" fill="#E02458" stroke="#FFFFFF" strokeWidth="3" />
                <text x="0" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">
                  TL
                </text>
              </g>
            </svg>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Order Progress</h3>
          <ol className="flex flex-col">
            {steps.map((step, idx) => {
              const isDone = idx < trackingStage;
              const isCurrent = idx === trackingStage;
              return (
                <li key={step.key} className="flex gap-3 relative pb-5 last:pb-0">
                  {idx < steps.length - 1 && (
                    <span
                      className={`absolute left-[11px] top-6 bottom-0 w-0.5 ${
                        isDone ? "bg-green-700" : "bg-gray-200"
                      }`}
                    />
                  )}
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 text-xs font-bold ${
                      isDone
                        ? "bg-green-700 text-white"
                        : isCurrent
                        ? "bg-[#2A004D] text-white ring-4 ring-purple-100"
                        : "bg-gray-100 border border-gray-200 text-gray-400"
                    }`}
                  >
                    {isDone ? "✓" : "•"}
                  </div>
                  <div className="flex-1 flex items-start justify-between gap-2">
                    <div>
                      <p className={`text-sm font-bold ${isCurrent ? "text-[#2A004D]" : "text-gray-900"}`}>
                        {step.title}
                      </p>
                      <p className="text-xs text-gray-500">{step.desc}</p>
                    </div>
                    <span className="text-xs font-bold text-gray-400 tabular-nums shrink-0">{step.time}</span>
                  </div>
                </li>
              );
            })}
          </ol>

          {orderId && (
            <form onSubmit={handleAskSupport} className="mt-5 pt-4 border-t border-gray-200 flex flex-col gap-2">
              <label className="text-xs font-bold text-gray-700">Ask Delivery Support</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Why is my order delayed?"
                  className="flex-1 h-9 px-3 rounded-lg border border-gray-200 text-xs"
                />
                <button
                  type="submit"
                  disabled={supportLoading}
                  className="px-3 h-9 rounded-lg bg-[#2A004D] text-white text-xs font-bold disabled:opacity-50"
                >
                  {supportLoading ? "..." : "Ask"}
                </button>
              </div>
              {supportReply && (
                <div className="rounded-lg bg-[#F7F7FA] border border-gray-200 p-2.5 text-xs text-gray-700">
                  <p>{supportReply.answer}</p>
                  {supportReply.tools_used?.length > 0 && (
                    <p className="mt-1 text-[10px] font-bold text-[#2A004D]">
                      Tools: {supportReply.tools_used.join(", ")}
                    </p>
                  )}
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
