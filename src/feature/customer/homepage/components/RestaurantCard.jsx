import { Button } from "../../../../components/Button.jsx";
import { Card } from "../../../../components/Card.jsx";

export function RestaurantCard({ restaurant, onSelect }) {
  return (
    <Card
      title={restaurant.name}
      subtitle={`${restaurant.cuisine_type || "Multi-cuisine"} • ★ ${restaurant.rating}`}
      action={
        <Button size="sm" onClick={() => onSelect(restaurant)}>
          Menu
        </Button>
      }
    >
      <p className="text-xs text-stone-500">{restaurant.address}</p>
    </Card>
  );
}
