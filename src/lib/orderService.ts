import { supabase } from "@/integrations/supabase/client";
import type { Snack } from "@/data/snacks";

interface CartItem {
  snack: Snack;
  quantity: number;
}

interface OrderData {
  transactionId: string;
  paymentMethod: string;
  total: number;
  items: {
    name: string;
    quantity: number;
    price: number;
    subtotal: number;
  }[];
}

export const saveOrder = async (
  items: CartItem[],
  transactionId: string,
  paymentMethod: string
): Promise<void> => {
  const total = items.reduce((sum, item) => sum + item.snack.price * item.quantity, 0);
  
  const orderItems = items.map((item) => ({
    name: item.snack.name,
    quantity: item.quantity,
    price: item.snack.price,
    subtotal: item.snack.price * item.quantity,
  }));

  const { error } = await supabase.from("orders").insert({
    transaction_id: transactionId,
    payment_method: paymentMethod,
    total,
    items: orderItems,
  });

  if (error) {
    console.error("Error saving order:", error);
    throw error;
  }
};

export const getOrderByTransactionId = async (transactionId: string): Promise<OrderData | null> => {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("transaction_id", transactionId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching order:", error);
    return null;
  }

  if (!data) return null;

  const row = data as OrderData & { transaction_id: string; payment_method: string };
  return {
    transactionId: row.transaction_id,
    paymentMethod: row.payment_method,
    total: Number(row.total),
    items: row.items,
  };
};

export const getRecentOrders = async (limit = 10) => {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching orders:", error);
    return [];
  }

  return data as OrderData[];
};
