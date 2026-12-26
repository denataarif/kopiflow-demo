import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Coffee,
  MessageCircle,
  Package,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { DailyTrend, Ingredient, MenuItem, SaleRecord, TabKey } from '../types';
import {
  buildWhatsAppRestockUrl,
  calculateMenuHpp,
  formatNumber,
  formatRp,
  getFoodCostBadge,
  getStockStatus,
} from '../utils/format';

interface DashboardTabProps {
  ingredients: Ingredient[];
  menus: MenuItem[];
  sales: SaleRecord[];
  trend: DailyTrend[];
  onNavigate: (tab: TabKey) => void;
  onQuickRestock: (ingredient: Ingredient) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  ingredients,
  menus,
  sales,
  trend,
  onNavigate,
  onQuickRestock,
}) => {
  const todayGross = sales.reduce((s, r) => s + r.grossRevenue, 0);
  const todayNet = sales.reduce((s, r) => s + r.netRevenue, 0);
  const todayHpp = sales.reduce((s, r) => s + r.totalHpp, 0);
  const todayProfit = sales.reduce((s, r) => s + r.profit, 0);
  const avgFoodCostPct = todayGross > 0 ? (todayHpp / todayGross) * 100 : 0;

  const lowStockItems = ingredients.filter((i) => getStockStatus(i) !== 'aman');
  const totalAssetValue = ingredients.reduce((s, i) => s + i.stock * i.costPerUnit, 0);

  const chartData: DailyTrend[] = [
    ...trend,
    {
      day: 'Hari Ini',
      revenue: todayGross,
      hpp: todayHpp,
      profit: todayProfit,
    },
  ];
  const maxRevenue = Math.max(...chartData.map((d) => d.revenue), 1);

  const menuAnalytics = menus
    .map((m) => {
      const hpp = calculateMenuHpp(m, ingredients);
      const profit = m.sellingPrice - hpp;
      const foodCostPct = m.sellingPrice > 0 ? (hpp / m.sellingPrice) * 100 : 0;
      return { ...m, hpp, profit, foodCostPct };
    })
    .sort((a, b) => b.foodCostPct - a.foodCostPct);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-stone-500 uppercase">
              Estimasi Profit Hari Ini
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-stone-900">{formatRp(todayProfit)}</p>
          <p className="mt-1.5 text-xs text-stone-500">
            Omzet bersih <span className="font-semibold text-stone-700">{formatRp(todayNet)}</span>{' '}
            (setelah komisi ojol/QRIS)
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-stone-500 uppercase">
              Rata-rata Food Cost (HPP)
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Coffee className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-stone-900">{avgFoodCostPct.toFixed(1)}%</p>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                getFoodCostBadge(avgFoodCostPct).colorClass
              }`}
            >
              {getFoodCostBadge(avgFoodCostPct).label}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-stone-500">
            Total HPP hari ini <span className="font-semibold text-stone-700">{formatRp(todayHpp)}</span>{' '}
            (target ideal ≤ 32%)
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-stone-500 uppercase">
              Bahan Perlu Restok
            </span>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                lowStockItems.length > 0
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-stone-900">
            {lowStockItems.length}{' '}
            <span className="text-sm font-medium text-stone-500">/ {ingredients.length} bahan</span>
          </p>
          <button
            onClick={() => onNavigate('inventory')}
            className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
          >
            Lihat stok gudang <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-stone-500 uppercase">
              Nilai Aset Stok Dapur
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 text-stone-700">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-stone-900">{formatRp(totalAssetValue)}</p>
          <p className="mt-1.5 text-xs text-stone-500">
            Modal tertahan di bahan baku aktif saat ini
          </p>
        </div>
      </div>

      {/* Main Grid: Chart + Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 7-Day Revenue vs HPP Chart */}
        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-stone-900">Omzet vs HPP (7 Hari Terakhir)</h2>
              <p className="text-xs text-stone-500">
                Data hari ini ter-update otomatis setiap kali penjualan dicatat
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-stone-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-600" /> Omzet
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-stone-300" /> HPP Bahan
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-56 items-end justify-between gap-2 sm:gap-4">
            {chartData.map((d) => {
              const revHeight = Math.max((d.revenue / maxRevenue) * 100, 6);
              const hppHeight = Math.max((d.hpp / maxRevenue) * 100, 4);
              const isToday = d.day === 'Hari Ini';
              return (
                <div key={d.day} className="group flex flex-1 flex-col items-center gap-2">
                  <div className="relative flex h-44 w-full items-end justify-center gap-1 sm:gap-1.5">
                    {/* Hover tooltip */}
                    <div className="pointer-events-none absolute -top-11 z-10 hidden whitespace-nowrap rounded-lg bg-stone-900 px-2.5 py-1.5 text-[11px] text-white shadow-md group-hover:block">
                      <div className="font-semibold">{d.day}</div>
                      <div>Omzet: {formatRp(d.revenue)}</div>
                      <div className="text-amber-300">HPP: {formatRp(d.hpp)}</div>
                    </div>

                    <div
                      style={{ height: `${revHeight}%` }}
                      className={`w-3.5 sm:w-5 rounded-t-md transition-all duration-300 ${
                        isToday ? 'bg-amber-600 ring-2 ring-amber-200' : 'bg-amber-500/85'
                      }`}
                    />
                    <div
                      style={{ height: `${hppHeight}%` }}
                      className="w-3.5 sm:w-5 rounded-t-md bg-stone-300 transition-all duration-300"
                    />
                  </div>
                  <span
                    className={`text-xs ${
                      isToday ? 'font-bold text-amber-800' : 'font-medium text-stone-500'
                    }`}
                  >
                    {d.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Alert Panel */}
        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-stone-900">Peringatan Stok Kritis</h2>
              <p className="text-xs text-stone-500">Order langsung ke supplier via WhatsApp</p>
            </div>
            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
              {lowStockItems.length} Alert
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {lowStockItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 p-6 text-center">
                <Package className="mx-auto h-7 w-7 text-emerald-600" />
                <p className="mt-2 text-sm font-semibold text-emerald-900">Semua stok aman!</p>
                <p className="text-xs text-emerald-700">Tidak ada bahan di bawah batas minimum.</p>
              </div>
            ) : (
              lowStockItems.map((ing) => {
                const status = getStockStatus(ing);
                return (
                  <div
                    key={ing.id}
                    className="flex flex-col gap-2.5 rounded-xl border border-stone-200/80 bg-stone-50/70 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-stone-900">{ing.name}</p>
                        <p className="text-xs text-stone-500">
                          Sisa:{' '}
                          <span className="font-bold text-rose-700">
                            {formatNumber(ing.stock)} {ing.unit}
                          </span>{' '}
                          (Min: {formatNumber(ing.minStock)} {ing.unit})
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${
                          status === 'kritis'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onQuickRestock(ing)}
                        className="flex-1 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
                      >
                        + Catat Restok
                      </button>
                      <a
                        href={buildWhatsAppRestockUrl(ing, 5)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> Order WA
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Menu Margin Health Table */}
      <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-stone-900">Kesehatan Margin & HPP per Menu</h2>
            <p className="text-xs text-stone-500">
              Diurutkan dari Food Cost tertinggi — bantu owner tahu menu mana yang margin-nya mulai
              tergerus
            </p>
          </div>
          <button
            onClick={() => onNavigate('recipes')}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            Buka Kalkulator Resep <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase">
                <th className="py-2.5 pr-4">Nama Menu</th>
                <th className="py-2.5 px-3">Harga Jual</th>
                <th className="py-2.5 px-3">HPP Otomatis</th>
                <th className="py-2.5 px-3">Profit / Porsi</th>
                <th className="py-2.5 pl-3 text-right">Food Cost %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {menuAnalytics.map((m) => {
                const badge = getFoodCostBadge(m.foodCostPct);
                return (
                  <tr key={m.id} className="hover:bg-stone-50/70">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-stone-900">{m.name}</div>
                      <div className="text-xs text-stone-400">{m.category}</div>
                    </td>
                    <td className="py-3 px-3 font-medium text-stone-700">
                      {formatRp(m.sellingPrice)}
                    </td>
                    <td className="py-3 px-3 font-medium text-stone-700">{formatRp(m.hpp)}</td>
                    <td className="py-3 px-3 font-bold text-emerald-700">{formatRp(m.profit)}</td>
                    <td className="py-3 pl-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${badge.colorClass}`}
                      >
                        {m.foodCostPct.toFixed(1)}% · {badge.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
