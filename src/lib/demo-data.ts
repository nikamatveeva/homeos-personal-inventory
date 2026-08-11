import type { CategoryMeta, InventoryItem } from "./types";

export const categoryMeta: CategoryMeta[] = [
  { id: "library", label: "Library", navLabel: "Books", singular: "book", glyph: "book", gradient: "linear-gradient(135deg,#ff6b9d,#a855f7)", color: "#a855f7", soft: "rgba(168,85,247,.12)" },
  { id: "wardrobe", label: "Wardrobe", navLabel: "Wardrobe", singular: "item", glyph: "shirt", gradient: "linear-gradient(135deg,#a855f7,#3b82f6)", color: "#6d5cf1", soft: "rgba(99,102,241,.12)" },
  { id: "medicine", label: "Medicine", navLabel: "Medicine", singular: "item", glyph: "pill", gradient: "linear-gradient(135deg,#06b6d4,#6366f1)", color: "#5267e8", soft: "rgba(6,182,212,.12)" },
  { id: "documents", label: "Documents", navLabel: "Documents", singular: "file", glyph: "file", gradient: "linear-gradient(135deg,#34d399,#0ea5e9)", color: "#149dc2", soft: "rgba(14,165,233,.12)" },
  { id: "cosmetics", label: "Cosmetics", navLabel: "Cosmetics", singular: "product", glyph: "sparkle", gradient: "linear-gradient(135deg,#f472b6,#e879f9)", color: "#dd65c5", soft: "rgba(244,114,182,.12)" },
  { id: "other", label: "Other", navLabel: "Other", singular: "object", glyph: "box", gradient: "linear-gradient(135deg,#fb923c,#ec4899)", color: "#ec6a67", soft: "rgba(251,146,60,.12)" },
];

export const demoItems: InventoryItem[] = [
  { id: "demo-01", name: "The Design of Everyday Things", category: "library", subtitle: "Don Norman", location: "Study / Bookcase / Shelf 2", details: "Design and research", tags: ["design", "non-fiction"], quantity: 1, accent: "#f07da7", created_at: "2026-08-10T12:10:00Z" },
  { id: "demo-02", name: "Clean Architecture", category: "library", subtitle: "Robert C. Martin", location: "Study / Bookcase / Shelf 3", details: "Software engineering", tags: ["technology", "architecture"], quantity: 1, accent: "#9b6bd1", created_at: "2026-08-09T09:10:00Z" },
  { id: "demo-03", name: "A Brief History of Time", category: "library", subtitle: "Stephen Hawking", location: "Living room / Bookcase / Shelf 1", details: "Popular science", tags: ["science"], quantity: 1, accent: "#db668e", created_at: "2026-08-08T09:10:00Z" },
  { id: "demo-04", name: "Linen shirt", category: "wardrobe", subtitle: "Top · Summer", location: "Bedroom / Wardrobe / Section A", details: "Lightweight", tags: ["tops", "summer"], quantity: 1, accent: "#8b6cdf", created_at: "2026-08-10T08:00:00Z" },
  { id: "demo-05", name: "Rain jacket", category: "wardrobe", subtitle: "Outerwear · All season", location: "Hall / Closet / Upper rail", details: "City shell", tags: ["outerwear", "rain"], quantity: 1, accent: "#5f83dd", created_at: "2026-08-06T08:00:00Z" },
  { id: "demo-06", name: "Walking shoes", category: "wardrobe", subtitle: "Shoes · Spring", location: "Hall / Shoe cabinet / Drawer 1", details: "Everyday", tags: ["shoes"], quantity: 1, accent: "#7664d5", created_at: "2026-08-04T08:00:00Z" },
  { id: "demo-07", name: "Adhesive bandages", category: "medicine", subtitle: "Dressings", location: "Bathroom / Wall cabinet / Box A", details: "Mixed sizes", tags: ["first aid"], quantity: 24, accent: "#48a7db", created_at: "2026-08-10T07:30:00Z" },
  { id: "demo-08", name: "Digital thermometer", category: "medicine", subtitle: "Diagnostic", location: "Bathroom / Wall cabinet / Box A", details: "Electronic", tags: ["devices"], quantity: 1, accent: "#6474dc", created_at: "2026-08-07T07:30:00Z" },
  { id: "demo-09", name: "Antiseptic spray", category: "medicine", subtitle: "First aid", location: "Kitchen / Upper cabinet / Shelf 2", details: "External use", tags: ["first aid"], quantity: 1, accent: "#24b5c4", created_at: "2026-08-05T07:30:00Z" },
  { id: "demo-10", name: "Rental agreement", category: "documents", subtitle: "Agreement", location: "Secure storage", details: "Synthetic demonstration file", tags: ["agreement"], quantity: 1, accent: "#1fbda8", created_at: "2026-08-09T15:00:00Z" },
  { id: "demo-11", name: "Coffee machine manual", category: "documents", subtitle: "Manual", location: "Secure storage", details: "PDF", tags: ["manual"], quantity: 1, accent: "#1e9fd0", created_at: "2026-08-03T15:00:00Z" },
  { id: "demo-12", name: "Bicycle warranty", category: "documents", subtitle: "Warranty", location: "Secure storage", details: "Valid until 2028", tags: ["warranty"], quantity: 1, accent: "#38bda9", created_at: "2026-08-01T15:00:00Z" },
  { id: "demo-13", name: "Hand cream", category: "cosmetics", subtitle: "Neutral Lab", location: "Bathroom / Cabinet / Shelf 1", details: "Hands and body", tags: ["care"], quantity: 1, accent: "#e170b9", created_at: "2026-08-10T11:00:00Z" },
  { id: "demo-14", name: "Shampoo", category: "cosmetics", subtitle: "Common Goods", location: "Bathroom / Shelving / Shelf 2", details: "Hair care", tags: ["hair"], quantity: 1, accent: "#d06bd2", created_at: "2026-08-02T11:00:00Z" },
  { id: "demo-15", name: "Cedar 01 perfume", category: "cosmetics", subtitle: "Sample Studio", location: "Bedroom / Dresser / Top drawer", details: "Fragrance", tags: ["perfume"], quantity: 1, accent: "#de7dd5", created_at: "2026-07-30T11:00:00Z" },
  { id: "demo-16", name: "Spare keys", category: "other", subtitle: "Important", location: "Hall / Console / Small tray", details: "Labelled set", tags: ["keys", "important"], quantity: 2, accent: "#ef785c", created_at: "2026-08-10T16:00:00Z" },
  { id: "demo-17", name: "Camera tripod", category: "other", subtitle: "Equipment", location: "Storage / Cabinet B / Lower shelf", details: "Compact", tags: ["camera", "equipment"], quantity: 1, accent: "#e96f8e", created_at: "2026-08-05T16:00:00Z" },
  { id: "demo-18", name: "Travel adapter", category: "other", subtitle: "Travel", location: "Study / Dresser / Drawer 2", details: "Universal", tags: ["travel"], quantity: 1, accent: "#f09245", created_at: "2026-07-28T16:00:00Z" },
];
