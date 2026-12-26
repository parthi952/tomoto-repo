import { Card } from "../../../../components/Card.jsx";

export function PaymentSummary({ items = [], total = 0 }) {
  return (
    <Card title="Order Summary" subtitle={`${items.length} item(s)`}>
      <div className="flex items-center justify-between border-t border-stone-100 pt-3 text-sm font-semibold text-stone-900">
        <span>Total</span>
        <span>${Number(total).toFixed(2)}</span>
      </div>
    </Card>
  );
}
