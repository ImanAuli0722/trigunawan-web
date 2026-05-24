<script setup>
</script>

<template>
<div class="flex min-h-screen bg-gray-100">

  <!-- SIDEBAR -->
  <aside class="w-64 bg-gray-900 text-white p-6 space-y-6">
    <h2 class="text-xl font-bold">ERP System</h2>

    <nav class="space-y-3 text-sm">
      <p class="text-white font-semibold">Dashboard</p>
      <p class="text-gray-400 hover:text-white cursor-pointer">Keuangan</p>
      <p class="text-gray-400 hover:text-white cursor-pointer">Inventory</p>
      <p class="text-gray-400 hover:text-white cursor-pointer">Penjualan</p>
      <p class="text-gray-400 hover:text-white cursor-pointer">Pembelian</p>
      <p class="text-gray-400 hover:text-white cursor-pointer">HRD</p>
    </nav>
  </aside>

  <!-- MAIN -->
  <div class="flex-1 flex flex-col">

    <!-- TOPBAR -->
    <header class="bg-white shadow px-6 py-4 flex justify-between items-center">
      <h1 class="font-semibold text-gray-700">Dashboard</h1>

      <div class="flex items-center gap-4">
        <span class="text-gray-500 text-sm">Admin</span>
        <div class="w-8 h-8 bg-gray-300 rounded-full"></div>
      </div>
    </header>

    <!-- CONTENT -->
    <main class="p-6">

      <!-- STATS -->
      <div class="grid md:grid-cols-4 gap-6 mb-6">

        <div class="bg-white p-4 rounded-xl shadow">
          <p class="text-sm text-gray-500">Revenue</p>
          <h3 class="text-xl font-bold text-green-600">Rp 120.000.000</h3>
        </div>

        <div class="bg-white p-4 rounded-xl shadow">
          <p class="text-sm text-gray-500">Total Order</p>
          <h3 class="text-xl font-bold text-blue-600">320</h3>
        </div>

        <div class="bg-white p-4 rounded-xl shadow">
          <p class="text-sm text-gray-500">Stock Barang</p>
          <h3 class="text-xl font-bold text-yellow-600">1.200</h3>
        </div>

        <div class="bg-white p-4 rounded-xl shadow">
          <p class="text-sm text-gray-500">Piutang</p>
          <h3 class="text-xl font-bold text-red-600">Rp 45.000.000</h3>
        </div>

      </div>

      <!-- CHART -->
      <div class="bg-white p-6 rounded-xl shadow mb-6">
        <h3 class="text-sm text-gray-500 mb-4">Grafik Penjualan</h3>

        <div class="flex items-end gap-3 h-40">
          <div class="w-8 bg-blue-500 h-20 rounded"></div>
          <div class="w-8 bg-blue-500 h-32 rounded"></div>
          <div class="w-8 bg-blue-500 h-24 rounded"></div>
          <div class="w-8 bg-blue-500 h-36 rounded"></div>
          <div class="w-8 bg-blue-500 h-28 rounded"></div>
        </div>
      </div>

      <!-- TABLE -->
      <div class="bg-white p-6 rounded-xl shadow">
        <h3 class="text-sm text-gray-500 mb-4">Transaksi Terbaru</h3>

        <table class="w-full text-sm">
          <thead>
            <tr class="border-b text-gray-400">
              <th class="py-2 text-left">Tanggal</th>
              <th class="text-left">Customer</th>
              <th class="text-left">Total</th>
              <th class="text-left">Status</th>
            </tr>
          </thead>

          <tbody class="text-gray-600">
            <tr class="border-b">
              <td class="py-2">12/03/2026</td>
              <td>PT ABC</td>
              <td>Rp 5.000.000</td>
              <td class="text-green-600">Lunas</td>
            </tr>

            <tr class="border-b">
              <td class="py-2">11/03/2026</td>
              <td>CV XYZ</td>
              <td>Rp 3.200.000</td>
              <td class="text-yellow-600">Proses</td>
            </tr>

            <tr>
              <td class="py-2">10/03/2026</td>
              <td>PT Maju</td>
              <td>Rp 7.500.000</td>
              <td class="text-red-600">Belum Bayar</td>
            </tr>
          </tbody>
        </table>
      </div>

    </main>

  </div>
</div>
</template>