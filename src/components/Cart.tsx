import { motion, AnimatePresence } from "framer-motion";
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
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-card rounded-lg p-6 shadow-card text-center"
      >
        <div className="text-5xl mb-3 opacity-50">🛒</div>
        <h3 className="font-heading font-semibold text-foreground mb-1">Your cart is empty</h3>
        <p className="text-sm text-muted-foreground">Add some delicious snacks!</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-lg shadow-card overflow-hidden"
    >
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-primary" />
          <h3 className="font-heading font-semibold text-foreground">
            Your Order ({itemCount} items)
          </h3>
        </div>
      </div>

      <div className="p-4 space-y-3 max-h-[300px] overflow-y-auto">
        <AnimatePresence>
          {items.map((item) => (
            <motion.div
              key={item.snack.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center justify-between gap-3 bg-secondary/50 rounded-lg p-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{item.snack.emoji}</span>
                <div>
                  <p className="font-medium text-foreground">{item.snack.name}</p>
                  <p className="text-sm text-muted-foreground">
                    ₹{item.snack.price.toFixed(2)} × {item.quantity}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-primary">
                  ₹{(item.snack.price * item.quantity).toFixed(2)}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onUpdateQuantity(item.snack.id, 0)}
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="p-4 border-t border-border bg-muted/30">
        <div className="flex justify-between items-center mb-4">
          <span className="text-muted-foreground">Total</span>
          <motion.span
            key={total}
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            className="text-2xl font-bold text-foreground"
          >
            ₹{total.toFixed(2)}
          </motion.span>
        </div>
        <Button
          onClick={onCheckout}
          className="w-full gradient-warm text-primary-foreground shadow-button hover:opacity-90 transition-opacity text-lg py-6"
        >
          Proceed to Payment
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>
    </motion.div>
  );
};

export default Cart;
