import type { CategoryMeta, InventoryItem } from "./types";

export const categoryMeta: CategoryMeta[] = [
  { id: "library", label: "Library", singular: "book", glyph: "B", color: "#356859", surface: "#dcebe4" },
  { id: "wardrobe", label: "Wardrobe", singular: "piece", glyph: "W", color: "#6f5478", surface: "#eee5f1" },
  { id: "medicine", label: "First aid", singular: "item", glyph: "+", color: "#b9543e", surface: "#f8e4df" },
  { id: "documents", label: "Documents", singular: "file", glyph: "D", color: "#355e78", surface: "#dfeaf0" },
  { id: "pantry", label: "Pantry", singular: "supply", glyph: "P", color: "#8a6828", surface: "#f4ead1" },
  { id: "other", label: "Everything else", singular: "item", glyph: "O", color: "#525c52", surface: "#e5e9e4" },
];

export const demoItems: InventoryItem[] = [
  { id: "demo-01", name: "The Design of Everyday Things", category: "library", location: "Study · Bookcase A · Shelf 2", details: "Reference", quantity: 1, accent: "#e16f51", created_at: "2026-08-10T12:10:00Z" },
  { id: "demo-02", name: "Field notes: coastal walks", category: "library", location: "Living room · Low cabinet", details: "Notebook", quantity: 1, accent: "#d7bc61", created_at: "2026-08-09T09:10:00Z" },
  { id: "demo-03", name: "Rain jacket", category: "wardrobe", location: "Hall · Closet · Upper rail", details: "All-season", quantity: 1, accent: "#719a8b", created_at: "2026-08-08T10:15:00Z" },
  { id: "demo-04", name: "Running shoes", category: "wardrobe", location: "Hall · Shoe cabinet · Drawer 1", details: "Outdoor", quantity: 1, accent: "#8d7897", created_at: "2026-08-07T10:15:00Z" },
  { id: "demo-05", name: "Digital thermometer", category: "medicine", location: "Bathroom · Wall cabinet · Box A", details: "Device", quantity: 1, accent: "#cf6650", created_at: "2026-08-06T14:00:00Z" },
  { id: "demo-06", name: "Adhesive bandages", category: "medicine", location: "Bathroom · Wall cabinet · Box A", details: "First-aid supply", quantity: 24, accent: "#e29a88", created_at: "2026-08-05T14:00:00Z" },
  { id: "demo-07", name: "Apartment inventory", category: "documents", location: "Study · Archive box · Folder 2", details: "PDF + paper copy", quantity: 1, accent: "#4f7890", created_at: "2026-08-04T08:00:00Z" },
  { id: "demo-08", name: "Coffee machine manual", category: "documents", location: "Study · Archive box · Folder 4", details: "Appliance", quantity: 1, accent: "#7899ab", created_at: "2026-08-03T08:00:00Z" },
  { id: "demo-09", name: "Coffee filters", category: "pantry", location: "Kitchen · Pantry · Drawer 3", details: "Size 02", quantity: 80, accent: "#bd8e39", created_at: "2026-08-02T11:00:00Z" },
  { id: "demo-10", name: "Oolong tea", category: "pantry", location: "Kitchen · Pantry · Shelf 1", details: "Loose leaf", quantity: 2, accent: "#9d7934", created_at: "2026-08-01T11:00:00Z" },
  { id: "demo-11", name: "Camera tripod", category: "other", location: "Storage · Cabinet B · Lower shelf", details: "Travel size", quantity: 1, accent: "#657066", created_at: "2026-07-31T16:00:00Z" },
  { id: "demo-12", name: "Spare keys", category: "other", location: "Hall · Console · Small tray", details: "Labelled set", quantity: 2, accent: "#8c958a", created_at: "2026-07-30T16:00:00Z" },
  { id: "demo-13", name: "Wool blanket", category: "other", location: "Bedroom · Wardrobe · Top shelf", details: "Winter", quantity: 1, accent: "#7c6f61", created_at: "2026-07-29T16:00:00Z" },
  { id: "demo-14", name: "Canvas tote", category: "wardrobe", location: "Hall · Closet · Hook 2", details: "Everyday", quantity: 1, accent: "#a78576", created_at: "2026-07-28T16:00:00Z" },
  { id: "demo-15", name: "Sketchbook", category: "library", location: "Study · Desk · Left drawer", details: "A5", quantity: 2, accent: "#d48e70", created_at: "2026-07-27T16:00:00Z" },
  { id: "demo-16", name: "Emergency torch", category: "other", location: "Hall · Console · Lower drawer", details: "Rechargeable", quantity: 1, accent: "#67795e", created_at: "2026-07-26T16:00:00Z" },
  { id: "demo-17", name: "Bike warranty", category: "documents", location: "Study · Archive box · Folder 4", details: "Expires 2028", quantity: 1, accent: "#5f8398", created_at: "2026-07-25T16:00:00Z" },
  { id: "demo-18", name: "Travel first-aid pouch", category: "medicine", location: "Bedroom · Wardrobe · Travel bin", details: "Packed", quantity: 1, accent: "#b85d4b", created_at: "2026-07-24T16:00:00Z" },
];
