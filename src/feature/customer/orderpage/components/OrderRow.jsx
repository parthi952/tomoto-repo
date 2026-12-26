import { Card } from "../../../../components/Card.jsx";

export function OrderRow({ order }) {
  return (
    <Card
      title={`Order #${order.id}`}
      subtitle={`Restaurant #${order.restaurant_id}`}
      action={
        <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium capitalize text-stone-700">
          {String(order.status).replace("_", " ")}
        </span>
      }
    >
      <p className="text-sm font-medium text-stone-900">
        Total: ${Number(order.total_amount).toFixed(2)}
      </p>
    </Card>
  );
}
