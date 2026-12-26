export type UnitType = 'gram' | 'ml' | 'pcs';

export interface Ingredient {
  id: string;
  name: string;
  category: 'Kopi & Teh' | 'Dairy & Oat' | 'Sirup & Pemanis' | 'Pastry & Food' | 'Packaging';
  unit: UnitType;
  stock: number;
  minStock: number;
  /** Harga per 1 unit (e.g., Rp per 1 gram, Rp per 1 ml, Rp per 1 pcs) */
  costPerUnit: number;
  /** Satuan beli kemasan untuk memudahkan restok (contoh: "1 kg", "1 Liter", "50 pcs") */
  packLabel: string;
  packSize: number;
  supplierName: string;
  supplierPhone: string;
}

export interface RecipeItem {
  ingredientId: string;
  quantity: number; // dalam unit bahan baku (gram / ml / pcs)
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Coffee' | 'Non-Coffee' | 'Pastry';
  sellingPrice: number;
  recipe: RecipeItem[];
}

export type SalesChannel = 'Dine-in / Cash' | 'QRIS' | 'GoFood' | 'GrabFood' | 'ShopeeFood';

export interface SaleRecord {
  id: string;
  timestamp: string;
  menuId: string;
  menuName: string;
  qty: number;
  channel: SalesChannel;
  grossRevenue: number;
  commissionRate: number; // 0 for cash, 0.007 for QRIS, 0.20 for ojol
  netRevenue: number;
  totalHpp: number;
  profit: number;
}

export interface OpnameRecord {
  id: string;
  date: string;
  totalItemsChecked: number;
  discrepancyCount: number;
  estimatedLossRp: number;
  notes: string;
}

export interface DailyTrend {
  day: string;
  revenue: number;
  hpp: number;
  profit: number;
}

export type TabKey = 'dashboard' | 'inventory' | 'recipes' | 'opname' | 'sales';
