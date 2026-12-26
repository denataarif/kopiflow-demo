import React, { useState } from 'react';
import {
  Download,
  MessageCircle,
  PackagePlus,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Ingredient, UnitType } from '../types';
import {
  buildWhatsAppRestockUrl,
  downloadCsv,
  formatNumber,
  formatRp,
  getStockStatus,
} from '../utils/format';

interface InventoryTabProps {
  ingredients: Ingredient[];
  onRestock: (id: string, addedQty: number, newCostPerUnit: number) => void;
  onAddIngredient: (ing: Ingredient) => void;
  restockTarget: Ingredient | null;
  onClearRestockTarget: () => void;
}

export const InventoryTab: React.FC<InventoryTabProps> = ({
  ingredients,
  onRestock,
  onAddIngredient,
  restockTarget,
  onClearRestockTarget,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');

  // Restock modal state
  const [activeRestock, setActiveRestock] = useState<Ingredient | null>(restockTarget);
  const [packsToAdd, setPacksToAdd] = useState<number>(5);
  const [newPackPrice, setNewPackPrice] = useState<number>(
    restockTarget ? Math.round(restockTarget.costPerUnit * restockTarget.packSize) : 0
  );

  // Sync external restock trigger from Dashboard
  React.useEffect(() => {
    if (restockTarget) {
      setActiveRestock(restockTarget);
      setPacksToAdd(5);
      setNewPackPrice(Math.round(restockTarget.costPerUnit * restockTarget.packSize));
    }
  }, [restockTarget]);

  // Add new ingredient modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<Ingredient['category']>('Kopi & Teh');
  const [newUnit, setNewUnit] = useState<UnitType>('gram');
  const [newStock, setNewStock] = useState(1000);
  const [newMinStock, setNewMinStock] = useState(500);
  const [newPackSize, setNewPackSize] = useState(1000);
  const [newPackLabel, setNewPackLabel] = useState('1 kg');
  const [newCostPack, setNewCostPack] = useState(150000);
  const [newSupplier, setNewSupplier] = useState('Supplier Lokal');

  const categories = ['Semua', 'Kopi & Teh', 'Dairy & Oat', 'Sirup & Pemanis', 'Pastry & Food', 'Packaging'];

  const filtered = ingredients.filter((i) => {
    const matchSearch =
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.supplierName.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'Semua' || i.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const openRestockModal = (ing: Ingredient) => {
    setActiveRestock(ing);
    setPacksToAdd(5);
    setNewPackPrice(Math.round(ing.costPerUnit * ing.packSize));
  };

  const closeRestockModal = () => {
    setActiveRestock(null);
    onClearRestockTarget();
  };

  const handleConfirmRestock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRestock) return;
    const addedQty = packsToAdd * activeRestock.packSize;
    const updatedCostPerUnit = newPackPrice / activeRestock.packSize;
    onRestock(activeRestock.id, addedQty, updatedCostPerUnit);
    closeRestockModal();
  };

  const handleCreateIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || newPackSize <= 0) return;
    onAddIngredient({
      id: `ing-${Date.now()}`,
      name: newName.trim(),
      category: newCat,
      unit: newUnit,
      stock: Number(newStock),
      minStock: Number(newMinStock),
      costPerUnit: Number(newCostPack) / Number(newPackSize),
      packLabel: newPackLabel || `${newPackSize} ${newUnit}`,
      packSize: Number(newPackSize),
      supplierName: newSupplier.trim() || 'Supplier Umum',
      supplierPhone: '6281234567890',
    });
    setShowAddModal(false);
    setNewName('');
  };

  const handleExport = () => {
    downloadCsv(
      'laporan-stok-kopiflow.csv',
      [
        'Nama Bahan',
        'Kategori',
        'Stok Saat Ini',
        'Satuan',
        'Batas Minimum',
        'Status',
        'Harga per Kemasan',
        'Kemasan',
        'Nilai Aset (Rp)',
        'Supplier',
      ],
      ingredients.map((i) => [
        i.name,
        i.category,
        i.stock,
        i.unit,
        i.minStock,
        getStockStatus(i).toUpperCase(),
        Math.round(i.costPerUnit * i.packSize),
        i.packLabel,
        Math.round(i.stock * i.costPerUnit),
        i.supplierName,
      ])
    );
  };

  return (
    <div className="space-y-5">
      {/* Demo Tip Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong>Tips Demo ke Owner:</strong> Coba klik <strong>Restok / Update Harga</strong>{' '}
            pada <em>Susu Oatside</em> dan naikkan harganya — lihat bagaimana{' '}
            <strong>HPP seluruh menu otomatis ikut berubah!</strong>
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari bahan baku atau supplier..."
            className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pr-4 pl-10 text-sm text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            <Download className="h-4 w-4" /> Export Excel (CSV)
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Tambah Bahan
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              categoryFilter === cat
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50/80 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase">
              <tr>
                <th className="py-3.5 px-4">Bahan Baku</th>
                <th className="py-3.5 px-4">Stok Saat Ini</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Harga Beli</th>
                <th className="py-3.5 px-4">Nilai Stok</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((ing) => {
                const status = getStockStatus(ing);
                const packPrice = ing.costPerUnit * ing.packSize;
                const stockValue = ing.stock * ing.costPerUnit;
                return (
                  <tr key={ing.id} className="hover:bg-stone-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-stone-900">{ing.name}</div>
                      <div className="text-xs text-stone-500">
                        {ing.category} · {ing.supplierName}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-stone-900">
                        {formatNumber(ing.stock)} {ing.unit}
                      </div>
                      <div className="text-xs text-stone-400">
                        Min: {formatNumber(ing.minStock)} {ing.unit}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                          status === 'kritis'
                            ? 'bg-rose-100 text-rose-700'
                            : status === 'menipis'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-stone-800">{formatRp(packPrice)}</div>
                      <div className="text-xs text-stone-400">per {ing.packLabel}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-stone-700">
                      {formatRp(stockValue)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openRestockModal(ing)}
                          className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
                        >
                          <PackagePlus className="h-3.5 w-3.5" /> Restok / Harga
                        </button>
                        <a
                          href={buildWhatsAppRestockUrl(ing, 5)}
                          target="_blank"
                          rel="noreferrer"
                          title="Kirim pesanan via WhatsApp ke Supplier"
                          className="inline-flex items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restock & Update Price Modal */}
      {activeRestock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-stone-900">Restok & Update Harga Beli</h3>
                <p className="text-xs text-stone-500">{activeRestock.name}</p>
              </div>
              <button
                onClick={closeRestockModal}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmRestock} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Jumlah Tambahan ({activeRestock.packLabel} / pack)
                </label>
                <input
                  type="number"
                  min={0}
                  value={packsToAdd}
                  onChange={(e) => setPacksToAdd(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-amber-500"
                />
                <p className="mt-1 text-xs text-stone-500">
                  Menambah{' '}
                  <strong>
                    {formatNumber(packsToAdd * activeRestock.packSize)} {activeRestock.unit}
                  </strong>{' '}
                  (boleh isi 0 jika hanya ingin update harga beli).
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Harga Beli Terbaru per {activeRestock.packLabel} (Rp)
                </label>
                <input
                  type="number"
                  min={100}
                  step={500}
                  value={newPackPrice}
                  onChange={(e) => setNewPackPrice(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-amber-500"
                />
                <p className="mt-1 text-xs text-amber-700">
                  Harga baru: {formatRp(newPackPrice / activeRestock.packSize)} /{' '}
                  {activeRestock.unit} — HPP semua menu yang memakai bahan ini otomatis ter-update.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeRestockModal}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Ingredient Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-stone-900">Tambah Bahan Baku Baru</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateIngredient} className="mt-4 grid grid-cols-2 gap-3.5">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-stone-700">Nama Bahan</label>
                <input
                  required
                  type="text"
                  placeholder="Contoh: Sirup Caramel Torani"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">Kategori</label>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as Ingredient['category'])}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                >
                  <option value="Kopi & Teh">Kopi & Teh</option>
                  <option value="Dairy & Oat">Dairy & Oat</option>
                  <option value="Sirup & Pemanis">Sirup & Pemanis</option>
                  <option value="Pastry & Food">Pastry & Food</option>
                  <option value="Packaging">Packaging</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">Satuan Resep</label>
                <select
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value as UnitType)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                >
                  <option value="gram">gram</option>
                  <option value="ml">ml</option>
                  <option value="pcs">pcs</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Isi per Kemasan ({newUnit})
                </label>
                <input
                  type="number"
                  min={1}
                  value={newPackSize}
                  onChange={(e) => setNewPackSize(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">Label Kemasan</label>
                <input
                  type="text"
                  placeholder="Contoh: 750 ml / 1 kg"
                  value={newPackLabel}
                  onChange={(e) => setNewPackLabel(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Harga Beli per Kemasan (Rp)
                </label>
                <input
                  type="number"
                  min={100}
                  value={newCostPack}
                  onChange={(e) => setNewCostPack(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">Nama Supplier</label>
                <input
                  type="text"
                  value={newSupplier}
                  onChange={(e) => setNewSupplier(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Stok Awal ({newUnit})
                </label>
                <input
                  type="number"
                  min={0}
                  value={newStock}
                  onChange={(e) => setNewStock(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Batas Minimum ({newUnit})
                </label>
                <input
                  type="number"
                  min={0}
                  value={newMinStock}
                  onChange={(e) => setNewMinStock(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div className="col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
                >
                  Simpan Bahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
