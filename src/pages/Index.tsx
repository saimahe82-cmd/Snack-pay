import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import SnackCard from "@/components/SnackCard";
import CategoryTabs from "@/components/CategoryTabs";
import Cart from "@/components/Cart";
import PaymentModal from "@/components/PaymentModal";
import QRBill from "@/components/QRBill";
import { snacks, type Snack } from "@/data/snacks";

interface CartItem {
  snack: Snack;
  quantity: number;
}

type AppState = "shopping" | "payment" | "complete";

const Index = () => {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeCategory, setActiveCategory] = useState("all");
  const [appState, setAppState] = useState<AppState>("shopping");
  const [transactionId, setTransactionId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  const filteredSnacks = useMemo(() => {
    if (activeCategory === "all") return snacks;
    return snacks.filter((snack) => snack.category === activeCategory);
  }, [activeCategory]);

  const cartItems: CartItem[] = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, quantity]) => ({
        snack: snacks.find((s) => s.id === id)!,
        quantity,
      }));
  }, [cart]);

  const total = cartItems.reduce(
    (sum, item) => sum + item.snack.price * item.quantity,
    0
  );

  const handleAddToCart = (snackId: string) => {
    setCart((prev) => ({ ...prev, [snackId]: (prev[snackId] || 0) + 1 }));
  };

  const handleRemoveFromCart = (snackId: string) => {
    setCart((prev) => ({
      ...prev,
      [snackId]: Math.max(0, (prev[snackId] || 0) - 1),
    }));
  };

  const handleUpdateQuantity = (snackId: string, quantity: number) => {
    setCart((prev) => ({ ...prev, [snackId]: quantity }));
  };

  const handleCheckout = () => {
    setAppState("payment");
  };

  const handlePaymentComplete = (method: string) => {
    const txId = `TXN${Date.now().toString(36).toUpperCase()}${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;
    setTransactionId(txId);
    setPaymentMethod(method);
    setAppState("complete");
  };

  const handleNewOrder = () => {
    setCart({});
    setAppState("shopping");
    setTransactionId("");
    setPaymentMethod("");
  };

  return (
    <div className="min-h-screen gradient-hero">
      <Header />

      <main className="container max-w-6xl mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {appState === "complete" ? (
            <motion.div
              key="complete"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-8"
            >
              <QRBill
                items={cartItems}
                transactionId={transactionId}
                paymentMethod={paymentMethod}
                onNewOrder={handleNewOrder}
              />
            </motion.div>
          ) : (
            <motion.div
              key="shopping"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Hero Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-8"
              >
                <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-2">
                  Pick Your Favorites 🍿
                </h2>
                <p className="text-muted-foreground">
                  Select snacks, pay instantly, and get your QR bill
                </p>
              </motion.div>

              <div className="grid lg:grid-cols-3 gap-6">
                {/* Snacks Grid */}
                <div className="lg:col-span-2 space-y-6">
                  <CategoryTabs
                    activeCategory={activeCategory}
                    onCategoryChange={setActiveCategory}
                  />

                  <motion.div
                    layout
                    className="grid grid-cols-2 md:grid-cols-3 gap-4"
                  >
                    <AnimatePresence mode="popLayout">
                      {filteredSnacks.map((snack) => (
                        <SnackCard
                          key={snack.id}
                          snack={snack}
                          quantity={cart[snack.id] || 0}
                          onAdd={() => handleAddToCart(snack.id)}
                          onRemove={() => handleRemoveFromCart(snack.id)}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </div>

                {/* Cart Sidebar */}
                <div className="lg:col-span-1">
                  <div className="sticky top-24">
                    <Cart
                      items={cartItems}
                      onUpdateQuantity={handleUpdateQuantity}
                      onCheckout={handleCheckout}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <PaymentModal
        open={appState === "payment"}
        onClose={() => setAppState("shopping")}
        total={total}
        onPaymentComplete={handlePaymentComplete}
      />
    </div>
  );
};

export default Index;
