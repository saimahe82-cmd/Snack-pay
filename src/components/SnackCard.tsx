import { Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Snack } from "@/data/snacks";

interface SnackCardProps {
  snack: Snack;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
}

const SnackCard = ({ snack, quantity, onAdd, onRemove }: SnackCardProps) => {
  return (
    <div className="group relative bg-card rounded-lg p-4 shadow-card hover:shadow-card-hover transition-shadow">
      <div className="flex flex-col items-center text-center">
        <div className="w-full h-24 mb-3 bg-secondary rounded-md flex items-center justify-center text-5xl">
          {snack.emoji}
        </div>
        <h3 className="font-heading font-medium text-foreground text-base mb-1">
          {snack.name}
        </h3>
        <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
          {snack.description}
        </p>
        <p className="text-xl font-medium text-primary tabular-nums mb-3">
          ₹{snack.price.toFixed(2)}
        </p>

        {quantity === 0 ? (
          <Button onClick={onAdd} className="w-full">
            <Plus className="mr-1" />
            Add to cart
          </Button>
        ) : (
          <div className="flex items-center gap-3 w-full justify-center">
            <Button
              variant="outline"
              size="icon"
              onClick={onRemove}
              className="h-9 w-9 border-primary/30 hover:bg-primary/10"
              aria-label={`Remove one ${snack.name}`}
            >
              <Minus className="text-primary" />
            </Button>
            <span className="font-medium text-lg text-foreground min-w-[2rem] text-center tabular-nums">
              {quantity}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={onAdd}
              className="h-9 w-9 border-primary/30 hover:bg-primary/10"
              aria-label={`Add one ${snack.name}`}
            >
              <Plus className="text-primary" />
            </Button>
          </div>
        )}
      </div>

      {quantity > 0 && (
        <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-md w-5 h-5 flex items-center justify-center text-xs font-medium tabular-nums">
          {quantity}
        </div>
      )}
    </div>
  );
};

export default SnackCard;
