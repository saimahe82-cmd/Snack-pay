export interface Snack {
  id: string;
  name: string;
  price: number;
  category: string;
  emoji: string;
  description: string;
}

export const snacks: Snack[] = [
  { id: "1", name: "Classic Chips", price: 30, category: "chips", emoji: "🥔", description: "Crispy golden potato chips" },
  { id: "2", name: "Cheese Nachos", price: 80, category: "chips", emoji: "🧀", description: "Loaded with melted cheese" },
  { id: "3", name: "Pretzels", price: 50, category: "chips", emoji: "🥨", description: "Soft & salty pretzels" },
  { id: "4", name: "Popcorn", price: 60, category: "snacks", emoji: "🍿", description: "Buttery movie-style popcorn" },
  { id: "5", name: "Chocolate Bar", price: 40, category: "sweets", emoji: "🍫", description: "Rich milk chocolate" },
  { id: "6", name: "Gummy Bears", price: 35, category: "sweets", emoji: "🐻", description: "Fruity chewy gummies" },
  { id: "7", name: "Cookie Pack", price: 45, category: "sweets", emoji: "🍪", description: "Chocolate chip cookies" },
  { id: "8", name: "Energy Bar", price: 70, category: "healthy", emoji: "💪", description: "Protein-packed snack" },
  { id: "9", name: "Mixed Nuts", price: 90, category: "healthy", emoji: "🥜", description: "Premium nut assortment" },
  { id: "10", name: "Fruit Cup", price: 75, category: "healthy", emoji: "🍇", description: "Fresh seasonal fruits" },
  { id: "11", name: "Soda", price: 25, category: "drinks", emoji: "🥤", description: "Refreshing cola drink" },
  { id: "12", name: "Juice Box", price: 35, category: "drinks", emoji: "🧃", description: "100% natural fruit juice" },
];

export const categories = [
  { id: "all", name: "All Snacks", emoji: "✨" },
  { id: "chips", name: "Chips", emoji: "🥔" },
  { id: "snacks", name: "Snacks", emoji: "🍿" },
  { id: "sweets", name: "Sweets", emoji: "🍬" },
  { id: "healthy", name: "Healthy", emoji: "🥗" },
  { id: "drinks", name: "Drinks", emoji: "🥤" },
];
