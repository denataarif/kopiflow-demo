import React, { useEffect, useState } from 'react';
import {
  Calculator,
  ClipboardCheck,
  Coffee,
  LayoutDashboard,
  Menu,
  Package,
  Receipt,
  RotateCcw,
  Store,
  X,
} from 'lucide-react';
import { DashboardTab } from './components/DashboardTab';
import { InventoryTab } from './components/InventoryTab';
import { OpnameTab } from './components/OpnameTab';
import { RecipesTab } from './components/RecipesTab';
import { SalesTab } from './components/SalesTab';
import {
  CHANNEL_COMMISSION,
  INITIAL_INGREDIENTS,
  INITIAL_MENUS,
  INITIAL_OPNAME_HISTORY,
  INITIAL_SALES,
  INITIAL_TREND,
} from './data/initialData';
import { Ingredient, MenuItem, OpnameRecord, SaleRecord, SalesChannel, TabKey } from './types';
import { calculateMenuHpp, getStockStatus } from './utils/format';

const STORAGE_KEY = 'kopiflow_demo_state_v1';

interface PersistedState {
  ingredients: Ingredient[];
  menus: MenuItem[];
  sales: SaleRecord[];
  opnameHistory: OpnameRecord[];
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PersistedState;
    }
  } catch {
    // fallback to initial data
  }
  return {
    ingredients: INITIAL_INGREDIENTS,
    menus: INITIAL_MENUS,
    sales: INITIAL_SALES,
    opnameHistory: INITIAL_OPNAME_HISTORY,
  };
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [outletName, setOutletName] = useState('Outlet 1 — Pusat');
  const [restockTarget, setRestockTarget] = useState<Ingredient | null>(null);

  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const lowStockCount = state.ingredients.filter((i) => getStockStatus(i) !== 'aman').length;

  const handleRestock = (id: string, addedQty: number, newCostPerUnit: number) => {
    setState((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((ing) =>
        ing.id === id
          ? {
              ...ing,
              stock: ing.stock + addedQty,
              costPerUnit: newCostPerUnit,
            }
          : ing
      ),
    }));
  };

  const handleAddIngredient = (ing: Ingredient) => {
    setState((prev) => ({
      ...prev,
      ingredients: [ing, ...prev.ingredients],
    }));
  };

  const handleUpdateMenu = (updated: MenuItem) => {
    setState((prev) => ({
      ...prev,
      menus: prev.menus.map((m) => (m.id === updated.id ? updated : m)),
    }));
  };

  const handleAddMenu = (menu: MenuItem) => {
    setState((prev) => ({
      ...prev,
      menus: [menu, ...prev.menus],
    }));
  };

  const handleCommitOpname = (actualMap: Record<string, number>, record: OpnameRecord) => {
    setState((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((ing) => ({
        ...ing,
        stock: actualMap[ing.id] ?? ing.stock,
      })),
      opnameHistory: [record, ...prev.opnameHistory],
    }));
  };

  const handleRecordSale = (menu: MenuItem, qty: number, channel: SalesChannel) => {
    setState((prev) => {
      const hppPerUnit = calculateMenuHpp(menu, prev.ingredients);
      const grossRevenue = menu.sellingPrice * qty;
      const commissionRate = CHANNEL_COMMISSION[channel];
      const netRevenue = grossRevenue * (1 - commissionRate);
      const totalHpp = hppPerUnit * qty;
      const profit = netRevenue - totalHpp;

      const now = new Date();
      const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      const newSale: SaleRecord = {
        id: `sale-${Date.now()}`,
        timestamp,
        menuId: menu.id,
        menuName: menu.name,
        qty,
        channel,
        grossRevenue,
        commissionRate,
        netRevenue,
        totalHpp,
        profit,
      };

      // Deduct ingredients based on recipe BOM
      const updatedIngredients = prev.ingredients.map((ing) => {
        const recipeItem = menu.recipe.find((r) => r.ingredientId === ing.id);
        if (!recipeItem) return ing;
        return {
          ...ing,
          stock: Math.max(0, ing.stock - recipeItem.quantity * qty),
        };
      });

      return {
        ...prev,
        ingredients: updatedIngredients,
        sales: [newSale, ...prev.sales],
      };
    });
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      ingredients: INITIAL_INGREDIENTS,
      menus: INITIAL_MENUS,
      sales: INITIAL_SALES,
      opnameHistory: INITIAL_OPNAME_HISTORY,
    });
  };

  const navItems: { key: TabKey; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      key: 'inventory',
      label: 'Stok Bahan Baku',
      icon: <Package className="h-4 w-4" />,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
    },
    { key: 'recipes', label: 'Kalkulator HPP & Resep', icon: <Calculator className="h-4 w-4" /> },
    { key: 'opname', label: 'Stock Opname', icon: <ClipboardCheck className="h-4 w-4" /> },
    { key: 'sales', label: 'Rekap Penjualan', icon: <Receipt className="h-4 w-4" /> },
  ];

  const pageMeta: Record<TabKey, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Ringkasan Operasional Cafe',
      subtitle: 'Pantau profit harian, food cost (HPP), dan stok bahan baku secara real-time.',
    },
    inventory: {
      title: 'Manajemen Stok Bahan Baku',
      subtitle: 'Kelola stok gudang, update harga beli supplier, dan kirim order restok via WhatsApp.',
    },
    recipes: {
      title: 'Kalkulator HPP & Resep Menu',
      subtitle: 'Hitung margin bersih setiap menu secara otomatis dari harga bahan baku terbaru.',
    },
    opname: {
      title: 'Stock Opname & Deteksi Kebocoran',
      subtitle: 'Bandingkan stok sistem dengan stok fisik dapur untuk mendeteksi selisih/waste.',
    },
    sales: {
      title: 'Rekap Penjualan Multi-Channel',
      subtitle: 'Hitung omzet bersih setelah komisi ojol/QRIS sekaligus potong stok otomatis.',
    },
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#1C1917] text-stone-200">
      <div>
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-white shadow-md">
            <Coffee className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-extrabold tracking-tight text-white">KopiFlow</div>
            <div className="text-[11px] font-medium text-amber-400">FnB Inventory & HPP</div>
          </div>
        </div>

        {/* Outlet Selector */}
        <div className="px-4 pb-4">
          <div className="rounded-xl bg-stone-800/80 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-stone-400 uppercase">
              <Store className="h-3 w-3" /> Cabang Aktif
            </div>
            <select
              value={outletName}
              onChange={(e) => setOutletName(e.target.value)}
              className="mt-1 w-full bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
            >
              <option className="bg-stone-900" value="Outlet 1 — Pusat">
                Outlet 1 — Pusat
              </option>
              <option className="bg-stone-900" value="Outlet 2 — Cabang Selatan">
                Outlet 2 — Cabang Selatan
              </option>
              <option className="bg-stone-900" value="Semua Cabang (Konsolidasi)">
                Semua Cabang (Konsolidasi)
              </option>
            </select>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setActiveTab(item.key);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-stone-400 hover:bg-stone-800/70 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active ? 'bg-white text-amber-700' : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Agency Demo Footer */}
      <div className="space-y-3 border-t border-stone-800 p-4">
        <button
          onClick={handleResetDemo}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-700 bg-stone-800/60 px-3 py-2 text-xs font-semibold text-stone-300 hover:bg-stone-800 hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Data Demo
        </button>
        <div className="rounded-xl bg-stone-800/40 px-3 py-2.5 text-[11px] text-stone-400">
          <div className="font-semibold text-stone-200">Interactive Client Demo</div>
          <p className="mt-0.5 leading-relaxed">
            Bisa dikustomisasi sesuai alur dapur, POS, & Google Sheets cafe Anda.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8F5]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{renderSidebarContent()}</aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="relative w-64 max-w-[80vw]">{renderSidebarContent()}</div>
          <div
            className="flex-1 bg-stone-950/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <button
            onClick={() => setMobileNavOpen(false)}
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-stone-200/80 bg-[#FAF8F5]/90 px-4 py-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="rounded-xl border border-stone-200 bg-white p-2 text-stone-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-stone-900 sm:text-xl">
                {pageMeta[activeTab].title}
              </h1>
              <p className="hidden text-xs text-stone-500 sm:block">
                {pageMeta[activeTab].subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 sm:inline-flex">
              {outletName}
            </span>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8">
          {activeTab === 'dashboard' && (
            <DashboardTab
              ingredients={state.ingredients}
              menus={state.menus}
              sales={state.sales}
              trend={INITIAL_TREND}
              onNavigate={setActiveTab}
              onQuickRestock={(ing) => {
                setRestockTarget(ing);
                setActiveTab('inventory');
              }}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryTab
              ingredients={state.ingredients}
              onRestock={handleRestock}
              onAddIngredient={handleAddIngredient}
              restockTarget={restockTarget}
              onClearRestockTarget={() => setRestockTarget(null)}
            />
          )}

          {activeTab === 'recipes' && (
            <RecipesTab
              menus={state.menus}
              ingredients={state.ingredients}
              onUpdateMenu={handleUpdateMenu}
              onAddMenu={handleAddMenu}
            />
          )}

          {activeTab === 'opname' && (
            <OpnameTab
              ingredients={state.ingredients}
              history={state.opnameHistory}
              onCommitOpname={handleCommitOpname}
            />
          )}

          {activeTab === 'sales' && (
            <SalesTab
              menus={state.menus}
              ingredients={state.ingredients}
              sales={state.sales}
              onRecordSale={handleRecordSale}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
