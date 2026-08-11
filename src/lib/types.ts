export const CATEGORIES = ["library", "wardrobe", "medicine", "documents", "cosmetics", "other"] as const;

export type Category = (typeof CATEGORIES)[number];

export interface InventoryItem {
  id: string;
  user_id?: string;
  name: string;
  category: Category;
  subtitle?: string | null;
  location: string;
  details?: string | null;
  tags: string[];
  quantity: number;
  accent?: string | null;
  created_at: string;
}

export type NewInventoryItem = Omit<InventoryItem, "id" | "user_id" | "created_at">;

export interface CategoryMeta {
  id: Category;
  label: string;
  navLabel: string;
  singular: string;
  glyph: string;
  gradient: string;
  color: string;
  soft: string;
}
