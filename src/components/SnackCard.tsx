import { motion } from "framer-motion";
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
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4 }}
      className="group relative bg-card rounded-lg p-4 shadow-card hover:shadow-card-hover transition-all duration-300"
    >
      <div className="flex flex-col items-center text-center">
        <motion.div
          className="text-5xl mb-3"
          whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
          transition={{ duration: 0.3 }}
        >
          {snack.emoji}
        </motion.div>
        <h3 className="font-heading font-semibold text-foreground text-lg mb-1">
          {snack.name}
        </h3>
        <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
          {snack.description}
        </p>
        <p className="text-xl font-bold text-primary mb-3">
          ₹{snack.price.toFixed(2)}
        </p>

        {quantity === 0 ? (
          <Button
            onClick={onAdd}
            className="w-full gradient-warm text-primary-foreground shadow-button hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add to Cart
          </Button>
        ) : (
          <div className="flex items-center gap-3 w-full justify-center">
            <Button
              variant="outline"
              size="icon"
              onClick={onRemove}
              className="h-9 w-9 rounded-full border-primary/30 hover:bg-primary/10"
            >
              <Minus className="w-4 h-4 text-primary" />
            </Button>
            <motion.span
              key={quantity}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
              className="font-bold text-lg text-foreground min-w-[2rem] text-center"
            >
              {quantity}
            </motion.span>
            <Button
              variant="outline"
              size="icon"
              onClick={onAdd}
              className="h-9 w-9 rounded-full border-primary/30 hover:bg-primary/10"
            >
              <Plus className="w-4 h-4 text-primary" />
            </Button>
          </div>
        )}
      </div>

      {quantity > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold shadow-button"
        >
          {quantity}
        </motion.div>
      )}
    </motion.div>
  );
};

export default SnackCard;
