# KopiFlow — Demo Sistem Inventori & HPP Cafe (FnB)

Aplikasi web demo interaktif untuk manajemen **Stok Bahan Baku, Kalkulator HPP/Resep (BOM), Stock Opname, dan Rekap Penjualan Multi-Channel** khusus bisnis Cafe & FnB.

## Fitur Utama
- **Dashboard Real-Time:** Estimasi profit harian, rata-rata Food Cost (HPP %), grafik omzet vs HPP 7 hari, dan alert stok kritis dengan tombol order WhatsApp ke supplier.
- **Manajemen Stok Bahan Baku:** Update stok & harga beli supplier (otomatis memperbarui HPP seluruh menu resep terkait) + Export Excel (CSV).
- **Kalkulator HPP & Resep (BOM):** Simulasi perubahan harga jual dan gramasi resep secara live, lengkap dengan estimasi profit Dine-in vs Ojol (-20%).
- **Stock Opname & Deteksi Kebocoran:** Bandingkan stok sistem vs stok fisik dapur beserta estimasi selisih dalam Rupiah.
- **Rekap Penjualan Multi-Channel:** Input penjualan (*Dine-in/Cash, QRIS, GoFood, GrabFood, ShopeeFood*) yang otomatis memotong stok bahan baku sesuai resep dan menghitung potongan komisi.

## Cara Menjalankan Secara Lokal

Pastikan sudah terinstal **Node.js** (v18+).

```bash
npm install
npm run dev
```

Lalu buka browser di `http://localhost:5173`.

## Build Produksi

```bash
npm run build
```
