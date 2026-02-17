// Sample product data for demo purposes
export const sampleProducts = [
  {
    name: "Premium Coffee Beans",
    size: "500g",
    category: "Beverages",
    price: 299.99,
    image_url: "https://images.unsplash.com/photo-1512372388054-a322888e67a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  },
  {
    name: "Organic Green Tea",
    size: "100 bags",
    category: "Beverages",
    price: 189.50,
    image_url: "https://images.unsplash.com/photo-1678140706470-adc675a31de7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  },
  {
    name: "Potato Chips - Original",
    size: "150g",
    category: "Snacks",
    price: 45.00,
    image_url: "https://images.unsplash.com/photo-1641693148759-843d17ceac24?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  },
  {
    name: "Orange Juice",
    size: "1L",
    category: "Beverages",
    price: 89.99,
    image_url: "https://images.unsplash.com/photo-1739138056344-3c852f4efc28?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  },
  {
    name: "Chocolate Chip Cookies",
    size: "200g",
    category: "Snacks",
    price: 65.00,
    image_url: "https://images.unsplash.com/photo-1734018959142-cf239ce90c82?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  },
  {
    name: "Mixed Nuts",
    size: "250g",
    category: "Snacks",
    price: 159.00,
    image_url: "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=400",
  },
  {
    name: "Instant Noodles",
    size: "Pack of 5",
    category: "Food",
    price: 75.00,
    image_url: "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=400",
  },
  {
    name: "Mineral Water",
    size: "500ml",
    category: "Beverages",
    price: 15.00,
    image_url: "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=400",
  },
];

// Sample inventory data for today
export const getSampleInventory = () => {
  return {
    beg: Math.floor(Math.random() * 50) + 20, // 20-70
    in: Math.floor(Math.random() * 20), // 0-20
    out: Math.floor(Math.random() * 15), // 0-15
  };
};

// Sample users for demo
export const sampleUsers = {
  admin: {
    email: "admin@tarzona.com",
    password: "admin123",
    name: "Admin User",
    role: "admin",
  },
  staff: {
    email: "staff@tarzona.com",
    password: "staff123",
    name: "Staff Member",
    role: "staff",
  },
};
