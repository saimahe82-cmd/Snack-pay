import { ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Snack } from "@/data/snacks";

interface CartItem {
  snack: Snack;
  quantity: number;
}

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (snackId: string, quantity: number) => void;
  onCheckout: () => void;
}

const Cart = ({ items, onUpdateQuantity, onCheckout }: CartProps) => {
  const total = items.reduce((sum, item) => sum + item.snack.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="bg-card rounded-lg p-6 shadow-card text-center">
        <ShoppingCart className="block w-8 h-8 mx-auto mb-3 text-muted-foreground" />
        <h3 className="font-heading font-medium text-foreground mb-1">Your cart is empty</h3>
        <p className="text-sm text-muted-foreground">Add snacks to get started</p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg shadow-card overflow-hidden">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-heading font-medium text-foreground">
            Your order ({itemCount} {itemCount === 1 ? "item" : "items"})
          </h3>
        </div>
      </div>

      <div className="p-4 space-y-3 max-h-[300px] overflow-y-auto">
        {items.map((item) => (
          <div
            key={item.snack.id}
            className="flex items-center justify-between gap-3 bg-secondary/50 rounded-sm p-3"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{item.snack.emoji}</span>
              <div>
                <p className="font-medium text-foreground">{item.snack.name}</p>
                <p className="text-sm text-muted-foreground tabular-nums">
                  ₹{item.snack.price.toFixed(2)} × {item.quantity}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-primary tabular-nums">
                ₹{(item.snack.price * item.quantity).toFixed(2)}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onUpdateQuantity(item.snack.id, 0)}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                aria-label={`Remove ${item.snack.name}`}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-border bg-muted/30">
        <div className="flex justify-between items-center mb-4">
          <span className="text-muted-foreground">Total</span>
          <span className="text-2xl font-medium text-foreground tabular-nums">
            ₹{total.toFixed(2)}
          </span>
        </div>
        <Button onClick={onCheckout} className="w-full h-11">
          Checkout
          <ArrowRight className="ml-2" />
        </Button>
      </div>
    </div>
  );
};

export default Cart;
