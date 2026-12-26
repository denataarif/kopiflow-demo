import React, { useState } from 'react';
import { Download, PlusCircle, Receipt, Sparkles } from 'lucide-react';
import { CHANNEL_COMMISSION } from '../data/initialData';
import { Ingredient, MenuItem, SaleRecord, SalesChannel } from '../types';
import { calculateMenuHpp, downloadCsv, formatRp } from '../utils/format';

interface SalesTabProps {
  menus: MenuItem[];
  ingredients: Ingredient[];
  sales: SaleRecord[];
  onRecordSale: (menu: MenuItem, qty: number, channel: SalesChannel) => void;
}

const CHANNELS: SalesChannel[] = ['Dine-in / Cash', 'QRIS', 'GoFood', 'GrabFood', 'ShopeeFood'];

export const SalesTab: React.FC<SalesTabProps> = ({
  menus,
  ingredients,
  sales,
  onRecordSale,
}) => {
  const [selectedMenuId, setSelectedMenuId] = useState(menus[0]?.id ?? '');
  const [qty, setQty] = useState(5);
  const [channel, setChannel] = useState<SalesChannel>('GoFood');
  const [toast, setToast] = useState<string | null>(null);

  const selectedMenu = menus.find((m) => m.id === selectedMenuId) ?? menus[0];
  const previewHpp = selectedMenu ? calculateMenuHpp(selectedMenu, ingredients) * qty : 0;
  const previewGross = selectedMenu ? selectedMenu.sellingPrice * qty : 0;
  const commission = CHANNEL_COMMISSION[channel];
  const previewNet = previewGross * (1 - commission);
  const previewProfit = previewNet - previewHpp;

  const totalGross = sales.reduce((s, r) => s + r.grossRevenue, 0);
  const totalNet = sales.reduce((s, r) => s + r.netRevenue, 0);
  const totalCommissionRp = totalGross - totalNet;
  const totalProfit = sales.reduce((s, r) => s + r.profit, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMenu || qty <= 0) return;
    onRecordSale(selectedMenu, qty, channel);
    setToast(
      `Tercatat ${qty}x ${selectedMenu.name} (${channel}) — stok bahan baku otomatis terpotong!`
    );
    setTimeout(() => setToast(null), 3500);
  };

  const handleExportSales = () => {
    downloadCsv(
      'rekap-penjualan-multichannel-kopiflow.csv',
      [
        'Jam',
        'Menu',
        'Qty',
        'Channel',
        'Omzet Kotor (Rp)',
        'Komisi (%)',
        'Omzet Bersih (Rp)',
        'Total HPP (Rp)',
        'Profit Bersih (Rp)',
      ],
      sales.map((s) => [
        s.timestamp,
        s.menuName,
        s.qty,
        s.channel,
        Math.round(s.grossRevenue),
        (s.commissionRate * 100).toFixed(1),
        Math.round(s.netRevenue),
        Math.round(s.totalHpp),
        Math.round(s.profit),
      ])
    );
  };

  return (
    <div className="space-y-5">
      {/* Quick Simulator Form */}
      <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-stone-900">
              Simulasi Input Penjualan & Potong Stok Otomatis
            </h2>
            <p className="text-xs text-stone-500">
              Setiap transaksi otomatis memotong stok bahan baku sesuai resep & menghitung potongan
              komisi ojol/QRIS
            </p>
          </div>
          {toast && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <Sparkles className="h-3.5 w-3.5" /> {toast}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-stone-600">Pilih Menu</label>
            <select
              value={selectedMenuId}
              onChange={(e) => setSelectedMenuId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-amber-500"
            >
              {menus.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({formatRp(m.sellingPrice)})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-stone-600">Jumlah (Cup/Porsi)</label>
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-bold outline-none focus:border-amber-500"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-stone-600">Channel Pembayaran</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as SalesChannel)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-amber-500"
            >
              {CHANNELS.map((ch) => (
                <option key={ch} value={ch}>
                  {ch} ({(CHANNEL_COMMISSION[ch] * 100).toFixed(1)}% fee)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end md:col-span-3">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-700 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" /> Catat & Potong Stok
            </button>
          </div>
        </form>

        {/* Live Preview Strip */}
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 rounded-xl bg-stone-50 px-4 py-2.5 text-xs text-stone-600">
          <span>
            Omzet Kotor: <strong className="text-stone-900">{formatRp(previewGross)}</strong>
          </span>
          <span>
            Potongan {channel} ({(commission * 100).toFixed(1)}%):{' '}
            <strong className="text-rose-600">-{formatRp(previewGross - previewNet)}</strong>
          </span>
          <span>
            HPP Bahan: <strong className="text-stone-900">-{formatRp(previewHpp)}</strong>
          </span>
          <span>
            Estimasi Profit Bersih:{' '}
            <strong className="text-emerald-700">{formatRp(previewProfit)}</strong>
          </span>
        </div>
      </div>

      {/* Multi-channel Rekap Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold text-stone-500 uppercase">Total Omzet Kotor</div>
          <div className="mt-1 text-xl font-extrabold text-stone-900">{formatRp(totalGross)}</div>
        </div>
        <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold text-stone-500 uppercase">
            Total Potongan Komisi Ojol & QRIS
          </div>
          <div className="mt-1 text-xl font-extrabold text-rose-600">
            -{formatRp(totalCommissionRp)}
          </div>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-xs">
          <div className="text-xs font-bold text-emerald-800 uppercase">
            Total Profit Bersih Hari Ini
          </div>
          <div className="mt-1 text-xl font-extrabold text-emerald-800">
            {formatRp(totalProfit)}
          </div>
        </div>
      </div>

      {/* Sales Table */}
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-stone-500" />
            <h3 className="text-sm font-bold text-stone-900">Rekap Transaksi Hari Ini</h3>
          </div>
          <button
            onClick={handleExportSales}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export Rekap Excel (CSV)
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50/80 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase">
              <tr>
                <th className="py-3 px-4">Jam</th>
                <th className="py-3 px-4">Menu</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4 text-right">Omzet Bersih</th>
                <th className="py-3 px-4 text-right">Total HPP</th>
                <th className="py-3 px-4 text-right">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {sales.map((s) => (
                <tr key={s.id} className="hover:bg-stone-50/70">
                  <td className="py-3 px-4 text-xs font-medium text-stone-500">{s.timestamp}</td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-stone-900">{s.menuName}</span>
                    <span className="ml-1.5 rounded-md bg-stone-100 px-1.5 py-0.5 text-xs font-semibold text-stone-600">
                      {s.qty}x
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        s.commissionRate >= 0.15
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      {s.channel}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-stone-800">
                    {formatRp(s.netRevenue)}
                  </td>
                  <td className="py-3 px-4 text-right text-stone-500">{formatRp(s.totalHpp)}</td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-700">
                    +{formatRp(s.profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
