export const CATEGORIES = [
  "library",
  "wardrobe",
  "medicine",
  "documents",
  "pantry",
  "other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type InventoryItem = {
  id: string;
  user_id?: string;
  name: string;
  category: Category;
  location: string;
  details?: string | null;
  quantity: number;
  accent?: string | null;
  created_at: string;
};

export type NewInventoryItem = Omit<InventoryItem, "id" | "created_at" | "user_id">;

export type CategoryMeta = {
  id: Category;
  label: string;
  singular: string;
  glyph: string;
  color: string;
  surface: string;
};
