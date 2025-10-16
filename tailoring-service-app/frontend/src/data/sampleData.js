import { TrendingUp, Search, FileText, Users, Package, Globe, Settings, User, Palette, Star } from 'lucide-react';

export const tailorData = {
  profile: {
    name: "John's Custom Tailoring",
    email: "john@customtailoring.com",
    phone: "+1234567890",
    address: "123 Fashion Street, City",
    website: "www.johntailoring.com"
  },
  stats: {
    totalRevenue: 15420,
    totalExpenses: 8230,
    profit: 7190,
    activeOrders: 12,
    completedOrders: 145
  },
  notifications: [
    { id: 1, message: "Order #1234 due tomorrow", type: "urgent", date: "2025-08-18" },
    { id: 2, message: "New customer inquiry", type: "info", date: "2025-08-17" },
    { id: 3, message: "Fabric order delivered", type: "success", date: "2025-08-17" }
  ]
};

export const tailors = [
  {
    id: 1,
    name: "John's Custom Tailoring",
    rating: 4.8,
    reviews: 127,
    specialties: ["Suits", "Formal Wear", "Alterations"],
    price: "$$",
    location: "Downtown",
    experience: "15 years",
    phone: "+1234567890"
  },
  {
    id: 2,
    name: "Maria's Fashion Studio",
    rating: 4.9,
    reviews: 203,
    specialties: ["Wedding Dresses", "Evening Gowns", "Custom Designs"],
    price: "$$$",
    location: "Fashion District",
    experience: "12 years",
    phone: "+1234567891"
  },
  {
    id: 3,
    name: "Classic Menswear",
    rating: 4.7,
    reviews: 89,
    specialties: ["Men's Suits", "Business Attire", "Casual Wear"],
    price: "$$",
    location: "Business Center",
    experience: "20 years",
    phone: "+1234567892"
  }
];

export const customers = [
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice@email.com",
    phone: "+1234567890",
    measurements: { chest: "36", waist: "28", hips: "38", height: "5'6\"" },
    orders: 3,
    totalSpent: 850
  },
  {
    id: 2,
    name: "Bob Smith",
    email: "bob@email.com",
    phone: "+1234567891",
    measurements: { chest: "42", waist: "34", shoulders: "18", height: "6'0\"" },
    orders: 2,
    totalSpent: 1200
  }
];

export const orders = [
  {
    id: 1,
    customerName: "Alice Johnson",
    item: "Evening Dress",
    status: "In Progress",
    dueDate: "2025-08-25",
    price: 450,
    priority: "high"
  },
  {
    id: 2,
    customerName: "Bob Smith",
    item: "Business Suit",
    status: "Measuring",
    dueDate: "2025-08-30",
    price: 750,
    priority: "medium"
  }
];

export const suppliers = [
  {
    id: 1,
    name: "Premium Fabrics Inc.",
    contact: "supplier1@fabrics.com",
    phone: "+1234567893",
    specialty: "Silk, Wool, Cotton",
    rating: 4.5
  },
  {
    id: 2,
    name: "Button & Thread Co.",
    contact: "info@buttonthread.com",
    phone: "+1234567894",
    specialty: "Buttons, Zippers, Thread",
    rating: 4.7
  }
];

export const tailorNavItems = [
  { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'orders', label: 'Orders', icon: FileText },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'suppliers', label: 'Suppliers', icon: Package },
  { id: 'website', label: 'Website', icon: Globe },
  { id: 'settings', label: 'Settings', icon: Settings }
];

export const customerNavItems = [
  { id: 'browse', label: 'Browse Tailors', icon: Search },
  { id: 'customizations', label: 'My Customizations', icon: Palette },
  { id: 'orders', label: 'My Orders', icon: FileText },
  { id: 'reviews', label: 'My Reviews', icon: Star },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings }
];

export const customizations = [
  {
    id: 1,
    name: "Evening Dress Design",
    outfitType: "dress",
    status: "draft",
    createdDate: "2025-08-20",
    lastModified: "2025-08-22",
    configuration: {
      outfitType: "dress",
      sleeves: "cap",
      neckline: "v-neck",
      corset: "boned",
      color: "#1e40af",
      measurements: {
        bust: "36",
        waist: "28",
        hips: "38",
        length: "120"
      },
      fabricType: "silk",
      notes: "Elegant evening dress for special occasions"
    }
  },
  {
    id: 2,
    name: "Business Blouse",
    outfitType: "blouse",
    status: "completed",
    createdDate: "2025-08-15",
    lastModified: "2025-08-18",
    configuration: {
      outfitType: "blouse",
      sleeves: "long",
      neckline: "round",
      color: "#ffffff",
      measurements: {
        bust: "36",
        waist: "28",
        length: "60"
      },
      fabricType: "cotton",
      notes: "Professional white blouse for work"
    }
  },
  {
    id: 3,
    name: "Custom Midi Skirt",
    outfitType: "skirt",
    status: "in_progress",
    createdDate: "2025-08-21",
    lastModified: "2025-08-23",
    configuration: {
      outfitType: "skirt",
      color: "#ef4444",
      measurements: {
        waist: "28",
        hips: "38",
        length: "70"
      },
      fabricType: "wool",
      notes: "A-line midi skirt in burgundy"
    }
  }
];

export const OUTFIT_CUSTOMIZATION_CONFIG = {
  dress: {
    sections: ['sleeves', 'neckline', 'corset', 'colors', 'measurements', 'fabric', 'notes'],
    measurements: [
      { key: 'bust', label: 'Bust (cm)', placeholder: 'e.g., 92', required: true },
      { key: 'waist', label: 'Waist (cm)', placeholder: 'e.g., 70', required: true },
      { key: 'hips', label: 'Hips (cm)', placeholder: 'e.g., 98', required: false },
      { key: 'length', label: 'Length (cm)', placeholder: 'e.g., 120', required: true }
    ],
    label: 'Dress'
  },
  blouse: {
    sections: ['sleeves', 'neckline', 'colors', 'measurements', 'fabric', 'notes'],
    measurements: [
      { key: 'bust', label: 'Bust (cm)', placeholder: 'e.g., 92', required: true },
      { key: 'waist', label: 'Waist (cm)', placeholder: 'e.g., 70', required: true },
      { key: 'length', label: 'Length (cm)', placeholder: 'e.g., 60', required: false }
    ],
    label: 'Blouse'
  },
  skirt: {
    sections: ['colors', 'measurements', 'fabric', 'notes'],
    measurements: [
      { key: 'waist', label: 'Waist (cm)', placeholder: 'e.g., 70', required: true },
      { key: 'hips', label: 'Hips (cm)', placeholder: 'e.g., 98', required: true },
      { key: 'length', label: 'Length (cm)', placeholder: 'e.g., 70', required: false }
    ],
    label: 'Skirt'
  },
  trousers: {
    sections: ['colors', 'measurements', 'fabric', 'notes'],
    measurements: [
      { key: 'waist', label: 'Waist (cm)', placeholder: 'e.g., 70', required: true },
      { key: 'hips', label: 'Hips (cm)', placeholder: 'e.g., 98', required: false },
      { key: 'length', label: 'Length (cm)', placeholder: 'e.g., 100', required: true },
      { key: 'inseam', label: 'Inseam (cm)', placeholder: 'e.g., 75', required: true }
    ],
    label: 'Trousers'
  }
};