-- Create orders table to store order history
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id TEXT NOT NULL UNIQUE,
  payment_method TEXT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  items JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access (since we don't have auth yet)
-- Orders can be viewed by anyone with the transaction ID
CREATE POLICY "Orders are publicly readable" 
ON public.orders 
FOR SELECT 
USING (true);

-- Create policy for public insert (for creating orders)
CREATE POLICY "Anyone can create orders" 
ON public.orders 
FOR INSERT 
WITH CHECK (true);