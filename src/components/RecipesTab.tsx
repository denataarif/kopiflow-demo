import React, { useState } from 'react';
import { Calculator, Download, Plus, Trash2, X } from 'lucide-react';
import { Ingredient, MenuItem, RecipeItem } from '../types';
import {
  calculateMenuHpp,
  downloadCsv,
  formatRp,
  getFoodCostBadge,
} from '../utils/format';

interface RecipesTabProps {
  menus: MenuItem[];
  ingredients: Ingredient[];
  onUpdateMenu: (menu: MenuItem) => void;
  onAddMenu: (menu: MenuItem) => void;
}

export const RecipesTab: React.FC<RecipesTabProps> = ({
  menus,
  ingredients,
  onUpdateMenu,
  onAddMenu,
}) => {
  const [selectedMenuId, setSelectedMenuId] = useState<string>(menus[0]?.id ?? '');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add menu form
  const [newMenuName, setNewMenuName] = useState('');
  const [newMenuCat, setNewMenuCat] = useState<MenuItem['category']>('Coffee');
  const [newMenuPrice, setNewMenuPrice] = useState(28000);

  // Add ingredient to recipe row
  const [addIngId, setAddIngId] = useState<string>(ingredients[0]?.id ?? '');
  const [addIngQty, setAddIngQty] = useState<number>(20);

  const selectedMenu = menus.find((m) => m.id === selectedMenuId) ?? menus[0];

  const handlePriceChange = (newPrice: number) => {
    if (!selectedMenu) return;
    onUpdateMenu({ ...selectedMenu, sellingPrice: Math.max(0, newPrice) });
  };

  const handleRecipeQtyChange = (ingredientId: string, qty: number) => {
    if (!selectedMenu) return;
    const updatedRecipe = selectedMenu.recipe.map((r) =>
      r.ingredientId === ingredientId ? { ...r, quantity: Math.max(0, qty) } : r
    );
    onUpdateMenu({ ...selectedMenu, recipe: updatedRecipe });
  };

  const handleRemoveRecipeItem = (ingredientId: string) => {
    if (!selectedMenu) return;
    onUpdateMenu({
      ...selectedMenu,
      recipe: selectedMenu.recipe.filter((r) => r.ingredientId !== ingredientId),
    });
  };

  const handleAddRecipeItem = () => {
    if (!selectedMenu || !addIngId || addIngQty <= 0) return;
    const exists = selectedMenu.recipe.find((r) => r.ingredientId === addIngId);
    let updatedRecipe: RecipeItem[];
    if (exists) {
      updatedRecipe = selectedMenu.recipe.map((r) =>
        r.ingredientId === addIngId ? { ...r, quantity: r.quantity + addIngQty } : r
      );
    } else {
      updatedRecipe = [...selectedMenu.recipe, { ingredientId: addIngId, quantity: addIngQty }];
    }
    onUpdateMenu({ ...selectedMenu, recipe: updatedRecipe });
  };

  const handleCreateMenu = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMenuName.trim()) return;
    const created: MenuItem = {
      id: `menu-${Date.now()}`,
      name: newMenuName.trim(),
      category: newMenuCat,
      sellingPrice: Number(newMenuPrice),
      recipe: ingredients[0] ? [{ ingredientId: ingredients[0].id, quantity: 18 }] : [],
    };
    onAddMenu(created);
    setSelectedMenuId(created.id);
    setShowAddModal(false);
    setNewMenuName('');
  };

  const handleExportHpp = () => {
    downloadCsv(
      'kalkulator-hpp-menu-kopiflow.csv',
      ['Nama Menu', 'Kategori', 'Harga Jual (Rp)', 'HPP Otomatis (Rp)', 'Profit/Porsi (Rp)', 'Food Cost (%)', 'Status'],
      menus.map((m) => {
        const hpp = calculateMenuHpp(m, ingredients);
        const pct = m.sellingPrice > 0 ? (hpp / m.sellingPrice) * 100 : 0;
        return [
          m.name,
          m.category,
          m.sellingPrice,
          Math.round(hpp),
          Math.round(m.sellingPrice - hpp),
          pct.toFixed(1),
          getFoodCostBadge(pct).label,
        ];
      })
    );
  };

  const selectedHpp = selectedMenu ? calculateMenuHpp(selectedMenu, ingredients) : 0;
  const selectedProfit = selectedMenu ? selectedMenu.sellingPrice - selectedHpp : 0;
  const selectedFoodCostPct =
    selectedMenu && selectedMenu.sellingPrice > 0
      ? (selectedHpp / selectedMenu.sellingPrice) * 100
      : 0;
  const ojolNetPrice = selectedMenu ? selectedMenu.sellingPrice * 0.8 : 0;
  const ojolProfit = ojolNetPrice - selectedHpp;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-stone-900">Kalkulator HPP & Resep (BOM)</h2>
          <p className="text-xs text-stone-500">
            Ubah gramasi resep atau harga jual untuk simulasi margin & profit secara live
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportHpp}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            <Download className="h-4 w-4" /> Export HPP (CSV)
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Tambah Menu
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Menu List */}
        <div className="space-y-2.5 lg:col-span-5">
          {menus.map((m) => {
            const hpp = calculateMenuHpp(m, ingredients);
            const pct = m.sellingPrice > 0 ? (hpp / m.sellingPrice) * 100 : 0;
            const badge = getFoodCostBadge(pct);
            const isSelected = selectedMenu?.id === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSelectedMenuId(m.id)}
                className={`w-full rounded-2xl border p-4 text-left transition cursor-pointer ${
                  isSelected
                    ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-100'
                    : 'border-stone-200/80 bg-white hover:border-stone-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-stone-900">{m.name}</div>
                    <div className="text-xs text-stone-500">
                      {m.category} · {m.recipe.length} bahan
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold ${badge.colorClass}`}
                  >
                    HPP {pct.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs">
                  <span className="text-stone-500">
                    Jual: <strong className="text-stone-800">{formatRp(m.sellingPrice)}</strong>
                  </span>
                  <span className="text-stone-500">
                    HPP: <strong className="text-stone-800">{formatRp(hpp)}</strong>
                  </span>
                  <span className="font-bold text-emerald-700">
                    +{formatRp(m.sellingPrice - hpp)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Selected Menu Recipe & Live Calculator */}
        {selectedMenu && (
          <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                  {selectedMenu.category}
                </span>
                <h3 className="text-lg font-extrabold text-stone-900">{selectedMenu.name}</h3>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-stone-500">Harga Jual (Rp):</label>
                <input
                  type="number"
                  step={1000}
                  value={selectedMenu.sellingPrice}
                  onChange={(e) => handlePriceChange(Number(e.target.value))}
                  className="w-28 rounded-xl border border-stone-200 px-3 py-1.5 text-right text-sm font-bold text-stone-900 outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Summary Metrics */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-stone-50 p-3">
                <div className="text-[11px] font-semibold text-stone-500">Total HPP</div>
                <div className="mt-1 text-base font-extrabold text-stone-900">
                  {formatRp(selectedHpp)}
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50/70 p-3">
                <div className="text-[11px] font-semibold text-emerald-700">Profit Dine-in</div>
                <div className="mt-1 text-base font-extrabold text-emerald-800">
                  {formatRp(selectedProfit)}
                </div>
              </div>
              <div className="rounded-xl bg-amber-50/70 p-3">
                <div className="text-[11px] font-semibold text-amber-800">Food Cost %</div>
                <div className="mt-1 text-base font-extrabold text-amber-900">
                  {selectedFoodCostPct.toFixed(1)}%
                </div>
              </div>
              <div className="rounded-xl bg-stone-50 p-3">
                <div className="text-[11px] font-semibold text-stone-500">Profit Ojol (-20%)</div>
                <div
                  className={`mt-1 text-base font-extrabold ${
                    ojolProfit < 5000 ? 'text-rose-600' : 'text-stone-900'
                  }`}
                >
                  {formatRp(ojolProfit)}
                </div>
              </div>
            </div>

            {/* Recipe Breakdown Table */}
            <div className="mt-5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
                <Calculator className="h-3.5 w-3.5" /> Komposisi Resep (Bill of Materials)
              </div>
              <div className="mt-2.5 divide-y divide-stone-100 rounded-xl border border-stone-200/80">
                {selectedMenu.recipe.map((item) => {
                  const ing = ingredients.find((i) => i.id === item.ingredientId);
                  if (!ing) return null;
                  const itemCost = ing.costPerUnit * item.quantity;
                  return (
                    <div
                      key={item.ingredientId}
                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-[160px] flex-1">
                        <div className="font-semibold text-stone-900">{ing.name}</div>
                        <div className="text-xs text-stone-400">
                          {formatRp(ing.costPerUnit)} / {ing.unit}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          value={item.quantity}
                          onChange={(e) =>
                            handleRecipeQtyChange(item.ingredientId, Number(e.target.value))
                          }
                          className="w-20 rounded-lg border border-stone-200 px-2 py-1 text-right text-sm font-semibold outline-none focus:border-amber-500"
                        />
                        <span className="w-10 text-xs text-stone-500">{ing.unit}</span>
                        <span className="w-24 text-right font-bold text-stone-800">
                          {formatRp(itemCost)}
                        </span>
                        <button
                          onClick={() => handleRemoveRecipeItem(item.ingredientId)}
                          className="rounded-lg p-1 text-stone-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Hapus dari resep"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add ingredient to recipe */}
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-stone-50 p-3">
                <select
                  value={addIngId}
                  onChange={(e) => setAddIngId(e.target.value)}
                  className="flex-1 min-w-[180px] rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium outline-none focus:border-amber-500"
                >
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id}>
                      {ing.name} ({ing.unit})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={addIngQty}
                  onChange={(e) => setAddIngQty(Number(e.target.value))}
                  className="w-20 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-right text-xs font-semibold outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={handleAddRecipeItem}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah Bahan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Menu Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-stone-900">Tambah Menu Baru</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateMenu} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700">Nama Menu</label>
                <input
                  required
                  type="text"
                  placeholder="Contoh: Iced Caramel Macchiato"
                  value={newMenuName}
                  onChange={(e) => setNewMenuName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700">Kategori</label>
                <select
                  value={newMenuCat}
                  onChange={(e) => setNewMenuCat(e.target.value as MenuItem['category'])}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                >
                  <option value="Coffee">Coffee</option>
                  <option value="Non-Coffee">Non-Coffee</option>
                  <option value="Pastry">Pastry</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700">Harga Jual (Rp)</label>
                <input
                  type="number"
                  step={1000}
                  value={newMenuPrice}
                  onChange={(e) => setNewMenuPrice(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm font-semibold outline-none focus:border-amber-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-600 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
                >
                  Buat Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
