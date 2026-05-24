<script setup>
const clients = [
  "PT. Oriental Textile Indonesia",
  "PT. Swan Trichele Indonesia",
  "PT. Pulaumas",
  "PT. Karunia Warna Abadi",
  "PT. Trigunawan",
  "CV. Abirama",
  "CV. Makmur Jaya Textile",
  "PT ISL",
  "PT Abdi Cipta Sukses Mandiri",
  "Basam Textile",
  "PT Swarna Cakra Utama",
  "CV. Prima Lestari"
]
</script>

<template>
  <div class="pt-24 bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 min-h-screen">

    <!-- HERO -->
    <section class="px-6 md:px-10 py-16">
      <div class="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">

        <!-- TEXT -->
        <div>
          <span class="bg-blue-100 text-blue-600 px-4 py-1 rounded-full text-sm">
            ERP Solution
          </span>

          <h1 class="text-4xl md:text-5xl font-bold mt-4 mb-4 text-gray-800 leading-tight">
            Jasa Pembuatan <br>
            <span class="text-blue-600">Aplikasi ERP</span>
          </h1>

          <p class="text-gray-600 mb-6">
            Tingkatkan efisiensi bisnis Anda dengan sistem ERP terintegrasi 
            untuk manajemen keuangan, stok, HR, dan operasional.
          </p>

          <div class="flex gap-4">
            <a href="https://wa.me/6281285897397" target="_blank"
              class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 shadow">
              Konsultasi Gratis
            </a>

         <button 
        @click="$router.push('/jasa-erpdemo')"
        class="border px-6 py-3 rounded-lg hover:bg-gray-100"
      >
        Lihat Demo
    </button>
          </div>
        </div>

        <!-- IMAGE -->
        <div class="relative flex justify-center">
          <img 
            src="@/assets/img/jasaerphero.jfif"
            class="rounded-2xl shadow-2xl"
          />
        </div>

      </div>
    </section>

    <!-- FITUR ERP -->
  <section class="py-20 px-6">
  <div class="max-w-6xl mx-auto text-center mb-14">
    <h2 class="text-3xl md:text-4xl font-bold text-gray-800">
      Fitur ERP System
    </h2>
    <p class="text-gray-500 mt-3">
      Sistem terintegrasi untuk mengelola seluruh operasional bisnis Anda
    </p>
  </div>

  <div class="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">

    <!-- KEUANGAN -->
    <div class="group bg-white p-6 rounded-2xl border hover:border-green-500 shadow-sm hover:shadow-xl transition">
      <h3 class="font-semibold text-lg text-gray-800 group-hover:text-green-600">
        💰 Keuangan & Akuntansi
      </h3>

      <ul class="text-sm text-gray-500 mt-3 space-y-2">
        <li>✔ Laporan laba rugi otomatis</li>
        <li>✔ Neraca & arus kas</li>
        <li>✔ Jurnal umum & buku besar</li>
        <li>✔ Monitoring cashflow real-time</li>
      </ul>
    </div>

    <!-- PEMBELIAN -->
    <div class="group bg-white p-6 rounded-2xl border hover:border-green-500 shadow-sm hover:shadow-xl transition">
      <h3 class="font-semibold text-lg text-gray-800 group-hover:text-green-600">
        🛒 Pembelian (Purchasing)
      </h3>

      <ul class="text-sm text-gray-500 mt-3 space-y-2">
        <li>✔ Request pembelian (PR)</li>
        <li>✔ Purchase Order (PO)</li>
        <li>✔ Tracking supplier</li>
        <li>✔ History & analisa pembelian</li>
      </ul>
    </div>

    <!-- PENJUALAN -->
    <div class="group bg-white p-6 rounded-2xl border hover:border-green-500 shadow-sm hover:shadow-xl transition">
      <h3 class="font-semibold text-lg text-gray-800 group-hover:text-green-600">
        💳 Penjualan (Sales)
      </h3>

      <ul class="text-sm text-gray-500 mt-3 space-y-2">
        <li>✔ Penawaran & invoice otomatis</li>
        <li>✔ Monitoring penjualan</li>
        <li>✔ Piutang pelanggan</li>
        <li>✔ Laporan penjualan real-time</li>
      </ul>
    </div>

    <!-- INVENTORY -->
    <div class="group bg-white p-6 rounded-2xl border hover:border-green-500 shadow-sm hover:shadow-xl transition">
      <h3 class="font-semibold text-lg text-gray-800 group-hover:text-green-600">
        📦 Inventory Management
      </h3>

      <ul class="text-sm text-gray-500 mt-3 space-y-2">
        <li>✔ Stok masuk & keluar otomatis</li>
        <li>✔ Multi gudang</li>
        <li>✔ Minimum stock alert</li>
        <li>✔ Stock opname</li>
      </ul>
    </div>

    <!-- HRD -->
    <div class="group bg-white p-6 rounded-2xl border hover:border-green-500 shadow-sm hover:shadow-xl transition">
      <h3 class="font-semibold text-lg text-gray-800 group-hover:text-green-600">
        👨‍💼 HRD & Payroll
      </h3>

      <ul class="text-sm text-gray-500 mt-3 space-y-2">
        <li>✔ Absensi karyawan</li>
        <li>✔ Gaji & payroll otomatis</li>
        <li>✔ Data karyawan lengkap</li>
        <li>✔ Laporan HR</li>
      </ul>
    </div>

    <!-- DASHBOARD -->
    <div class="group bg-white p-6 rounded-2xl border hover:border-green-500 shadow-sm hover:shadow-xl transition">
      <h3 class="font-semibold text-lg text-gray-800 group-hover:text-green-600">
        📊 Dashboard & Analitik
      </h3>

      <ul class="text-sm text-gray-500 mt-3 space-y-2">
        <li>✔ Grafik bisnis real-time</li>
        <li>✔ KPI perusahaan</li>
        <li>✔ Monitoring semua divisi</li>
        <li>✔ Decision support system</li>
      </ul>
    </div>

  </div>
</section>

<div class="text-center mt-16">
  <p class="text-gray-500">
    Semua modul saling terintegrasi dalam 1 sistem
  </p>

  <h3 class="text-xl font-semibold mt-2 text-gray-800">
    Tidak perlu lagi pakai banyak aplikasi terpisah
  </h3>
</div>

<section class="py-20 bg-gray-100 px-6">
  <div class="max-w-6xl mx-auto text-center mb-12">
    <h2 class="text-3xl font-bold text-gray-800">
      Preview Dashboard ERP
    </h2>
    <p class="text-gray-500 mt-2">
      Tampilan sistem yang akan Anda dapatkan
    </p>
  </div>

  <!-- DASHBOARD -->
  <div class="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">

    <div class="grid md:grid-cols-5 min-h-[400px]">

      <!-- SIDEBAR -->
      <div class="bg-gray-900 text-white p-6 space-y-4">
        <h3 class="font-bold text-lg mb-6">ERP System</h3>

        <p class="text-gray-300">Dashboard</p>
        <p class="text-gray-400">Keuangan</p>
        <p class="text-gray-400">Inventory</p>
        <p class="text-gray-400">Penjualan</p>
        <p class="text-gray-400">Pembelian</p>
        <p class="text-gray-400">HRD</p>
      </div>

      <!-- CONTENT -->
      <div class="col-span-4 p-6">

        <!-- TOP STATS -->
        <div class="grid md:grid-cols-4 gap-4 mb-6">

          <div class="bg-green-100 p-4 rounded-xl">
            <p class="text-sm text-gray-600">Revenue</p>
            <h3 class="text-xl font-bold text-green-600">Rp 120jt</h3>
          </div>

          <div class="bg-blue-100 p-4 rounded-xl">
            <p class="text-sm text-gray-600">Order</p>
            <h3 class="text-xl font-bold text-blue-600">320</h3>
          </div>

          <div class="bg-yellow-100 p-4 rounded-xl">
            <p class="text-sm text-gray-600">Stock</p>
            <h3 class="text-xl font-bold text-yellow-600">1,200</h3>
          </div>

          <div class="bg-red-100 p-4 rounded-xl">
            <p class="text-sm text-gray-600">Piutang</p>
            <h3 class="text-xl font-bold text-red-600">Rp 45jt</h3>
          </div>

        </div>

        <!-- CHART (FAKE) -->
        <div class="bg-gray-50 p-6 rounded-xl mb-6">
          <p class="text-sm text-gray-500 mb-4">Grafik Penjualan</p>

          <div class="flex items-end gap-2 h-32">
            <div class="bg-blue-500 w-6 h-20 rounded"></div>
            <div class="bg-blue-500 w-6 h-24 rounded"></div>
            <div class="bg-blue-500 w-6 h-16 rounded"></div>
            <div class="bg-blue-500 w-6 h-28 rounded"></div>
            <div class="bg-blue-500 w-6 h-20 rounded"></div>
          </div>
        </div>

        <!-- TABLE -->
        <div>
          <p class="text-sm text-gray-500 mb-3">Transaksi Terbaru</p>

          <table class="w-full text-sm text-left">
            <thead>
              <tr class="text-gray-400 border-b">
                <th class="py-2">Tanggal</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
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

      </div>

    </div>
  </div>

  
</section>
    <!-- BENEFIT -->
    <section class="bg-white py-20 px-6">
      <div class="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">

        <img 
          src="@/assets/img/jasaerp.jfif"
          class="rounded-xl shadow"
        />

        <div>
          <h2 class="text-3xl font-bold mb-4">
            Kenapa ERP Penting?
          </h2>

          <ul class="space-y-3 text-gray-600">
            <li>✔ Integrasi semua divisi dalam satu sistem</li>
            <li>✔ Mengurangi human error</li>
            <li>✔ Efisiensi waktu & biaya operasional</li>
            <li>✔ Data real-time untuk keputusan bisnis</li>
          </ul>
        </div>

      </div>
    </section>

    <!-- PRICING -->
   <section class="py-20 px-6 bg-gray-50">
  <div class="text-center mb-14">
    <h2 class="text-3xl md:text-4xl font-bold text-gray-800">
      Paket ERP Solution
    </h2>
    <p class="text-gray-500 mt-2">
      Pilih solusi terbaik sesuai kebutuhan bisnis Anda
    </p>
  </div>

  <div class="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">

    <!-- BASIC -->
    <div class="group bg-white p-8 rounded-2xl border hover:shadow-xl transition">
      <h3 class="text-lg font-semibold text-gray-700">Basic</h3>

      <p class="text-4xl font-bold mt-4 text-gray-800">
        Rp 25jt
      </p>

      <p class="text-sm text-gray-400 mt-1">
        Cocok untuk bisnis kecil
      </p>

      <ul class="mt-6 space-y-3 text-sm text-gray-600">
        <li>✔ Modul Keuangan</li>
        <li>✔ Modul Inventory</li>
        <li>✔ Setup Awal</li>
        <li>✔ Training Basic</li>
      </ul>

      <button class="mt-8 w-full py-3 rounded-lg bg-gray-800 text-white hover:bg-black transition">
        Pilih Paket
      </button>
    </div>

    <!-- BEST SELLER -->
    <div class="relative bg-white p-8 rounded-2xl border-2 border-green-500 shadow-xl scale-105">

      <!-- Badge -->
      <span class="absolute top-0 right-0 bg-green-500 text-white text-xs px-3 py-1 rounded-bl-xl">
        BEST SELLER
      </span>

      <h3 class="text-lg font-semibold text-gray-700">Standard</h3>

      <p class="text-4xl font-bold mt-4 text-green-600">
        Rp 40jt
      </p>

      <p class="text-sm text-gray-400 mt-1">
        Paling banyak dipilih
      </p>

      <ul class="mt-6 space-y-3 text-sm text-gray-600">
        <li>✔ Semua fitur Basic</li>
        <li>✔ Modul HRD</li>
        <li>✔ Dashboard Analytics</li>
        <li>✔ Multi User</li>
        <li>✔ Support 3 Bulan</li>
      </ul>

      <button class="mt-8 w-full py-3 rounded-lg bg-green-500 text-white hover:bg-green-600 transition">
        Pilih Paket
      </button>
    </div>

    <!-- CUSTOM -->
    <div class="group bg-white p-8 rounded-2xl border hover:shadow-xl transition">
      <h3 class="text-lg font-semibold text-gray-700">Enterprise</h3>

      <p class="text-4xl font-bold mt-4 text-gray-800">
        Custom
      </p>

      <p class="text-sm text-gray-400 mt-1">
        Untuk perusahaan besar
      </p>

      <ul class="mt-6 space-y-3 text-sm text-gray-600">
        <li>✔ Full Modul ERP</li>
        <li>✔ Integrasi API</li>
        <li>✔ Custom Workflow</li>
        <li>✔ Dedicated Support</li>
        <li>✔ Maintenance 1 Tahun</li>
      </ul>

      <button class="mt-8 w-full py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition">
        Konsultasi
      </button>
    </div>

  </div>
</section>

<section class="py-20 bg-gradient-to-b from-white to-gray-50">
  
  <!-- TITLE -->
  <div class="text-center mb-14">
    <h2 class="text-3xl md:text-4xl font-bold text-gray-800">
      Kenapa Harus RestoTECH?
    </h2>
    <p class="text-gray-500 mt-3">
      Kami bukan hanya developer, tapi partner bisnis Anda
    </p>
  </div>

  <!-- GRID -->
  <div class="max-w-6xl mx-auto grid md:grid-cols-4 gap-8 px-6">

    <!-- ITEM -->
    <div class="group bg-white p-6 rounded-2xl border 
                hover:border-green-500 
                hover:shadow-xl 
                transition duration-300 text-center">

      <div class="w-14 h-14 mx-auto flex items-center justify-center 
                  bg-green-100 rounded-xl mb-4
                  group-hover:bg-green-500 transition">

        <svg class="w-6 h-6 text-green-600 group-hover:text-white transition"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M9 12l2 2l4 -4M12 3a9 9 0 100 18a9 9 0 000-18z"/>
        </svg>

      </div>

      <h3 class="font-semibold text-lg text-gray-800 group-hover:text-green-600">
        Terpercaya
      </h3>

      <p class="text-sm text-gray-500 mt-2">
        Dipercaya berbagai bisnis & perusahaan
      </p>
    </div>

    <!-- ITEM -->
    <div class="group bg-white p-6 rounded-2xl border 
                hover:border-green-500 
                hover:shadow-xl 
                transition duration-300 text-center">

      <div class="w-14 h-14 mx-auto flex items-center justify-center 
                  bg-green-100 rounded-xl mb-4
                  group-hover:bg-green-500 transition">

        <svg class="w-6 h-6 text-green-600 group-hover:text-white transition"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M13 10V3L4 14h7v7l9-11h-7z"/>
        </svg>

      </div>

      <h3 class="font-semibold text-lg text-gray-800 group-hover:text-green-600">
        Cepat & Tepat
      </h3>

      <p class="text-sm text-gray-500 mt-2">
        Pengerjaan cepat tanpa mengurangi kualitas
      </p>
    </div>

    <!-- ITEM -->
    <div class="group bg-white p-6 rounded-2xl border 
                hover:border-green-500 
                hover:shadow-xl 
                transition duration-300 text-center">

      <div class="w-14 h-14 mx-auto flex items-center justify-center 
                  bg-green-100 rounded-xl mb-4
                  group-hover:bg-green-500 transition">

        <svg class="w-6 h-6 text-green-600 group-hover:text-white transition"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2"/>
        </svg>

      </div>

      <h3 class="font-semibold text-lg text-gray-800 group-hover:text-green-600">
        Harga Transparan
      </h3>

      <p class="text-sm text-gray-500 mt-2">
        Tanpa biaya tersembunyi
      </p>
    </div>

    <!-- ITEM -->
    <div class="group bg-white p-6 rounded-2xl border 
                hover:border-green-500 
                hover:shadow-xl 
                transition duration-300 text-center">

      <div class="w-14 h-14 mx-auto flex items-center justify-center 
                  bg-green-100 rounded-xl mb-4
                  group-hover:bg-green-500 transition">

        <svg class="w-6 h-6 text-green-600 group-hover:text-white transition"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M18.364 5.636l-12.728 12.728M5.636 5.636l12.728 12.728"/>
        </svg>

      </div>

      <h3 class="font-semibold text-lg text-gray-800 group-hover:text-green-600">
        Support 24/7
      </h3>

      <p class="text-sm text-gray-500 mt-2">
        Tim siap membantu kapan saja
      </p>
    </div>

  </div>

  <!-- EXTRA TRUST -->
  <div class="mt-16 text-center">
    <p class="text-gray-500">
      Sudah membantu <span class="font-semibold text-gray-800">100+ client</span> 
      dan menyelesaikan <span class="font-semibold text-gray-800">250+ project</span>
    </p>
  </div>

<section class="py-20 bg-white overflow-hidden">

  <!-- TITLE -->
  <div class="text-center mb-12">
    <h2 class="text-3xl md:text-4xl font-bold text-gray-800">
      Klien Kami
    </h2>
    <p class="text-gray-500 mt-2">
      Dipercaya oleh berbagai bisnis & perusahaan
    </p>
  </div>

  <!-- SLIDER -->
  <div class="relative w-full overflow-hidden">

    <div class="flex gap-6 animate-marquee whitespace-nowrap">

      <!-- LOOP 1 -->
      <div v-for="(client, i) in clients" :key="i"
        class="bg-gray-100 px-6 py-4 rounded-xl text-center min-w-[220px]
               hover:bg-white hover:shadow-lg transition group">

        <p class="font-semibold text-gray-600 group-hover:text-green-600">
          {{ client }}
        </p>
      </div>

      <!-- LOOP DUPLICATE (biar infinite smooth) -->
      <div v-for="(client, i) in clients" :key="'dup-'+i"
        class="bg-gray-100 px-6 py-4 rounded-xl text-center min-w-[220px]
               hover:bg-white hover:shadow-lg transition group">

        <p class="font-semibold text-gray-600 group-hover:text-green-600">
          {{ client }}
        </p>
      </div>

    </div>

  </div>

  <p class="text-center text-gray-500 mt-10">
    Dan masih banyak lagi klien yang telah mempercayakan sistem mereka kepada kami
  </p>

</section>

</section>

    <!-- CTA -->
    <section class="py-20 bg-blue-600 text-white text-center">
      <h2 class="text-3xl font-bold mb-4">
        Siap Digitalisasi Bisnis Anda?
      </h2>
      <p class="mb-6">Konsultasi gratis sekarang juga</p>

      <a href="https://wa.me/6281285897397"
        class="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200">
        Hubungi Sekarang
      </a>
    </section>

  </div>
</template>

