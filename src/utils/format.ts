import { Ingredient, MenuItem } from '../types';

export function formatRp(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 1,
  }).format(value);
}

export function calculateMenuHpp(menu: MenuItem, ingredients: Ingredient[]): number {
  return menu.recipe.reduce((sum, item) => {
    const ing = ingredients.find((i) => i.id === item.ingredientId);
    if (!ing) return sum;
    return sum + ing.costPerUnit * item.quantity;
  }, 0);
}

export function getStockStatus(ing: Ingredient): 'kritis' | 'menipis' | 'aman' {
  if (ing.stock <= ing.minStock * 0.7) return 'kritis';
  if (ing.stock <= ing.minStock) return 'menipis';
  return 'aman';
}

export function getFoodCostBadge(percent: number): {
  label: string;
  colorClass: string;
} {
  if (percent <= 32) {
    return {
      label: 'Sehat',
      colorClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    };
  }
  if (percent <= 42) {
    return {
      label: 'Waspada',
      colorClass: 'bg-amber-100 text-amber-800 border-amber-200',
    };
  }
  return {
    label: 'Margin Tipis',
    colorClass: 'bg-rose-100 text-rose-800 border-rose-200',
  };
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  // BOM for proper Excel UTF-8 opening
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildWhatsAppRestockUrl(ing: Ingredient, packsToOrder = 5): string {
  const totalQty = packsToOrder * ing.packSize;
  const estCost = formatRp(totalQty * ing.costPerUnit);
  const msg = `Halo ${ing.supplierName},\n\nKami dari *Kopi Senja Roastery* mau order restok bahan berikut:\n• *${ing.name}*\n• Jumlah: *${packsToOrder} pack* (${ing.packLabel}/pack = ${formatNumber(totalQty)} ${ing.unit})\n• Estimasi: ${estCost}\n\nMohon info ketersediaan & jadwal kirim hari ini ya. Terima kasih!`;
  return `https://wa.me/${ing.supplierPhone}?text=${encodeURIComponent(msg)}`;
}
