import React, { useState } from 'react';
import { CheckCircle2, ClipboardCheck, ShieldAlert } from 'lucide-react';
import { Ingredient, OpnameRecord } from '../types';
import { formatNumber, formatRp } from '../utils/format';

interface OpnameTabProps {
  ingredients: Ingredient[];
  history: OpnameRecord[];
  onCommitOpname: (
    actualMap: Record<string, number>,
    record: OpnameRecord
  ) => void;
}

export const OpnameTab: React.FC<OpnameTabProps> = ({
  ingredients,
  history,
  onCommitOpname,
}) => {
  // Pre-fill with slight realistic discrepancy on 2 items so demo immediately shows value!
  const [actualStock, setActualStock] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    ingredients.forEach((ing) => {
      if (ing.id === 'ing-freshmilk') {
        map[ing.id] = Math.max(0, ing.stock - 650); // contoh selisih 650 ml
      } else if (ing.id === 'ing-beans') {
        map[ing.id] = Math.max(0, ing.stock - 140); // contoh selisih 140 gram
      } else {
        map[ing.id] = ing.stock;
      }
    });
    return map;
  });
  const [notes, setNotes] = useState('Opname rutin akhir shift sore');
  const [justSaved, setJustSaved] = useState(false);

  const rows = ingredients.map((ing) => {
    const actual = actualStock[ing.id] ?? ing.stock;
    const diff = actual - ing.stock; // negatif = bocor / kurang
    const diffRp = diff * ing.costPerUnit;
    return { ing, actual, diff, diffRp };
  });

  const discrepancyItems = rows.filter((r) => r.diff !== 0);
  const totalLossRp = rows.reduce((s, r) => (r.diffRp < 0 ? s + Math.abs(r.diffRp) : s), 0);

  const handleSave = () => {
    const record: OpnameRecord = {
      id: `opn-${Date.now()}`,
      date: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      totalItemsChecked: ingredients.length,
      discrepancyCount: discrepancyItems.length,
      estimatedLossRp: Math.round(totalLossRp),
      notes: notes.trim() || 'Stock opname dapur',
    };
    onCommitOpname(actualStock, record);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 3000);
  };

  return (
    <div className="space-y-5">
      {/* Top Summary Banner */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold text-stone-500 uppercase">Item Diperiksa</div>
          <div className="mt-1.5 text-2xl font-extrabold text-stone-900">
            {ingredients.length} <span className="text-sm font-medium text-stone-500">bahan</span>
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold text-stone-500 uppercase">Ditemukan Selisih</div>
          <div className="mt-1.5 text-2xl font-extrabold text-amber-700">
            {discrepancyItems.length}{' '}
            <span className="text-sm font-medium text-stone-500">bahan berbeda</span>
          </div>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 uppercase">
            <ShieldAlert className="h-4 w-4" /> Estimasi Kebocoran / Waste
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-rose-700">
            {formatRp(totalLossRp)}
          </div>
        </div>
      </div>

      {/* Opname Input Table */}
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-stone-900">
              Form Stock Opname (Sistem vs Fisik Dapur)
            </h2>
            <p className="text-xs text-stone-500">
              Masukkan hasil timbang/hitung fisik di dapur untuk mendeteksi selisih stok otomatis
            </p>
          </div>
          {justSaved && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" /> Stok sistem berhasil disinkronkan!
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50/80 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase">
              <tr>
                <th className="py-3 px-4">Bahan Baku</th>
                <th className="py-3 px-4 text-right">Stok Sistem</th>
                <th className="py-3 px-4 text-right">Stok Fisik (Input)</th>
                <th className="py-3 px-4 text-right">Selisih</th>
                <th className="py-3 px-4 text-right">Dampak Rupiah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rows.map(({ ing, actual, diff, diffRp }) => (
                <tr key={ing.id} className="hover:bg-stone-50/70">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-stone-900">{ing.name}</div>
                    <div className="text-xs text-stone-400">{ing.category}</div>
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-stone-600">
                    {formatNumber(ing.stock)} {ing.unit}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        value={actual}
                        onChange={(e) =>
                          setActualStock((prev) => ({
                            ...prev,
                            [ing.id]: Math.max(0, Number(e.target.value)),
                          }))
                        }
                        className="w-24 rounded-lg border border-stone-200 px-2.5 py-1 text-right text-sm font-bold text-stone-900 outline-none focus:border-amber-500"
                      />
                      <span className="w-10 text-left text-xs text-stone-500">{ing.unit}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-bold">
                    {diff === 0 ? (
                      <span className="text-emerald-600">Cocok</span>
                    ) : (
                      <span className={diff < 0 ? 'text-rose-600' : 'text-amber-700'}>
                        {diff > 0 ? '+' : ''}
                        {formatNumber(diff)} {ing.unit}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-bold">
                    {diff === 0 ? (
                      <span className="text-stone-400">Rp 0</span>
                    ) : (
                      <span className={diffRp < 0 ? 'text-rose-600' : 'text-emerald-700'}>
                        {diffRp > 0 ? '+' : ''}
                        {formatRp(diffRp)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-stone-100 bg-stone-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan opname (misal: tumpah saat kalibrasi espresso)..."
            className="flex-1 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-amber-500"
          />
          <button
            onClick={handleSave}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
          >
            <ClipboardCheck className="h-4 w-4" /> Simpan & Sesuaikan Stok Sistem
          </button>
        </div>
      </div>

      {/* Opname History */}
      <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-stone-900">Riwayat Stock Opname</h3>
        <div className="mt-3 space-y-2.5">
          {history.map((h) => (
            <div
              key={h.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-100 bg-stone-50/60 px-4 py-3 text-xs"
            >
              <div>
                <span className="font-bold text-stone-900">{h.date}</span>
                <span className="mx-2 text-stone-300">|</span>
                <span className="text-stone-600">{h.notes}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-stone-500">{h.discrepancyCount} item selisih</span>
                <span className="font-bold text-rose-700">
                  Potensi rugi: {formatRp(h.estimatedLossRp)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
