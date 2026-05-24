<script setup>
import speedIcon from '@/assets/icon/fast.png'
import modernIcon from '@/assets/icon/modern.png'
import amanIcon from '@/assets/icon/aman.png'
</script>

<template>
  <div class="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 min-h-screen pt-24">

    <!-- HERO -->
  <section 
  class="pt-28 pb-20 px-6 md:px-10 bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 overflow-hidden"
>
  <div class="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">

    <!-- TEXT -->
    <div>
      <span class="bg-green-100 text-green-600 px-4 py-1 rounded-full text-sm">
        Mobile App Solution
      </span>

      <h1 class="text-4xl md:text-5xl font-bold mt-4 mb-4 text-gray-800 leading-tight">
        Jasa Pembuatan <br>
        <span class="text-green-600">Aplikasi Android</span>
      </h1>

      <p class="text-gray-600 mb-6">
        Bangun aplikasi Android profesional untuk bisnis Anda. Cepat, modern, dan scalable.
      </p>

      <div class="flex gap-4">
        <a href="https://wa.me/6281285897397" target="_blank"
          class="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 shadow">
          Konsultasi Gratis
        </a>

        <button class="border px-6 py-3 rounded-lg hover:bg-gray-100">
          Lihat Portfolio
        </button>
      </div>

      <!-- STATS -->
      <div class="flex gap-6 mt-8 text-sm text-gray-500">
        <div>
          <p class="font-bold text-gray-800">100+</p>
          <p>Aplikasi</p>
        </div>
        <div>
          <p class="font-bold text-gray-800">50+</p>
          <p>Client</p>
        </div>
        <div>
          <p class="font-bold text-gray-800">5+</p>
          <p>Tahun</p>
        </div>
      </div>
    </div>

    <!-- MOCKUP 3 HP -->
    <div class="relative flex justify-center items-center">

      <!-- Blur background -->
      <div class="absolute w-72 h-72 bg-green-200 rounded-full blur-3xl opacity-30"></div>

      <!-- LEFT PHONE -->
      <img 
        src="@/assets/img/andoidl.png"
        class="w-40 md:w-48 rounded-2xl shadow-xl 
               transform -rotate-12 translate-x-6 z-10 
               hover:scale-105 transition duration-300"
      />

      <!-- CENTER PHONE (MAIN) -->
      <img 
        src="@/assets/img/andoid1.png"
        class="w-70 md:w-70 rounded-2xl shadow-2xl 
               z-20 
               hover:scale-110 transition duration-300"
      />

      <!-- RIGHT PHONE -->
      <img 
        src="https://images.unsplash.com/photo-1555066931-4365d14bab8c"
        class="w-40 md:w-48 rounded-2xl shadow-xl 
               transform rotate-12 -translate-x-6 z-10 
               hover:scale-105 transition duration-300"
      />

    </div>

  </div>
</section>

    <!-- KEUNGGULAN -->
    <section class="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-8">

            <div class="bg-white p-6 rounded-2xl shadow hover:shadow-xl transition">

            <img 
                :src="speedIcon"s
                class="w-12 mb-3 transition duration-300 
                    group-hover:scale-110"
            />

            <h3 class="font-semibold text-lg">Super Cepat</h3>
            <p class="text-gray-500 text-sm mt-2">
                Performa ringan & optimal di semua device Android
            </p>

        </div>

         <div class="bg-white p-6 rounded-2xl shadow hover:shadow-xl transition">

            <img 
                :src="modernIcon"s
                class="w-12 mb-3 transition duration-300 
                    group-hover:scale-110"
            />

            <h3 class="font-semibold text-lg">Ui Modern</h3>
            <p class="text-gray-500 text-sm mt-2">
                Design clean, modern & user friendly
            </p>

        </div>

 
         <div class="bg-white p-6 rounded-2xl shadow hover:shadow-xl transition">

            <img 
                :src="amanIcon"s
                class="w-12 mb-3 transition duration-300 
                    group-hover:scale-110"
            />

            <h3 class="font-semibold text-lg">Aman & Stabil</h3>
            <p class="text-gray-500 text-sm mt-2">
            Sistem secure dengan standar terbaik
            </p>

        </div>

    

    </section>

    <!-- USE CASE -->
    <section id="layanan" class="py-20 bg-white">

  <!-- HEADER -->
  <div class="text-center mb-14">
    <h2 class="text-3xl md:text-4xl font-bold text-gray-800">
      Solusi Aplikasi Android
    </h2>
    <p class="text-gray-500 mt-3">
      Kami bantu berbagai jenis kebutuhan aplikasi mobile
    </p>
  </div>

  <!-- GRID -->
  <div class="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-8">

    <!-- CARD -->
    <div class="group p-6 border rounded-2xl 
                hover:border-green-500 
                shadow-sm hover:shadow-xl 
                hover:-translate-y-2
                transition duration-300">

      <div class="w-14 h-14 flex items-center justify-center 
                  rounded-xl bg-green-100 mb-4 
                  group-hover:bg-green-500 transition">

        <!-- ICON -->
        <svg class="w-7 h-7 text-green-600 group-hover:text-white transition"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M9 17v-6h13M9 17l-4-4m4 4l-4 4"/>
        </svg>

      </div>

      <h3 class="font-semibold text-lg mb-2 text-gray-800 group-hover:text-green-600 transition">
        Aplikasi UMKM
      </h3>

      <p class="text-gray-500 text-sm">
        Solusi untuk toko, restoran, dan bisnis kecil agar lebih digital
      </p>
    </div>

    <!-- CARD -->
    <div class="group p-6 border rounded-2xl 
                hover:border-green-500 
                shadow-sm hover:shadow-xl 
                hover:-translate-y-2
                transition duration-300">

      <div class="w-14 h-14 flex items-center justify-center 
                  rounded-xl bg-green-100 mb-4 
                  group-hover:bg-green-500 transition">

        <svg class="w-7 h-7 text-green-600 group-hover:text-white transition"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M8 7V3m8 4V3m-9 8h10m-11 9h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v11a2 2 0 002 2z"/>
        </svg>

      </div>

      <h3 class="font-semibold text-lg mb-2 text-gray-800 group-hover:text-green-600 transition">
        Aplikasi Booking
      </h3>

      <p class="text-gray-500 text-sm">
        Sistem reservasi online untuk hotel, klinik, dan layanan jasa
      </p>
    </div>

    <!-- CARD -->
    <div class="group p-6 border rounded-2xl 
                hover:border-green-500 
                shadow-sm hover:shadow-xl 
                hover:-translate-y-2
                transition duration-300">

      <div class="w-14 h-14 flex items-center justify-center 
                  rounded-xl bg-green-100 mb-4 
                  group-hover:bg-green-500 transition">

        <svg class="w-7 h-7 text-green-600 group-hover:text-white transition"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z"/>
        </svg>

      </div>

      <h3 class="font-semibold text-lg mb-2 text-gray-800 group-hover:text-green-600 transition">
        Aplikasi Custom
      </h3>

      <p class="text-gray-500 text-sm">
        Dibuat sesuai kebutuhan bisnis Anda secara fleksibel & scalable
      </p>
    </div>

  </div>

</section>

    <!-- PORTFOLIO -->
<section class="py-20 bg-gradient-to-b from-slate-50 to-slate-100">

  <div class="text-center mb-14">
    <h2 class="text-3xl font-bold text-gray-800">
      Portfolio Aplikasi Android
    </h2>
    <p class="text-gray-500 mt-2">
      Beberapa aplikasi yang telah kami kerjakan
    </p>
  </div>

  <div class="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-8">

    <!-- ITEM 1 -->
    <div class="group bg-white rounded-2xl shadow hover:shadow-2xl transition overflow-hidden">

      <img 
        src="@/assets/img/tokoonline.png"
        class="w-full h-52 object-cover group-hover:scale-105 transition"
      />

      <div class="p-5">
        <span class="text-xs bg-green-100 text-green-600 px-2 py-1 rounded">
          E-Commerce
        </span>

        <h3 class="font-semibold mt-3 text-lg">
          Aplikasi Toko Online
        </h3>

        <p class="text-gray-500 text-sm mt-2">
          Aplikasi jual beli lengkap dengan pembayaran online dan tracking order.
        </p>
               <button class="mt-3 text-green-600 text-sm hover:underline">
        Lihat Detail →
        </button>

      </div>

    </div>

    <!-- ITEM 2 -->
    <div class="group bg-white rounded-2xl shadow hover:shadow-2xl transition overflow-hidden">

      <img 
        src="@/assets/img/bookingonline.png"
        class="w-full h-52 object-cover group-hover:scale-105 transition"
      />

      <div class="p-5">
        <span class="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
          Booking
        </span>

        <h3 class="font-semibold mt-3 text-lg">
          Aplikasi Booking Hotel
        </h3>

        <p class="text-gray-500 text-sm mt-2">
          Sistem reservasi hotel dengan fitur kalender, pembayaran, dan notifikasi.
        </p>

        <button class="mt-3 text-green-600 text-sm hover:underline">
        Lihat Detail →
        </button>

      </div>

    </div>

    <!-- ITEM 3 -->
    <div class="group bg-white rounded-2xl shadow hover:shadow-2xl transition overflow-hidden">

      <img 
        src="@/assets/img/erponline.png"
        class="w-full h-52 object-cover group-hover:scale-105 transition"
      />

      <div class="p-5">
        <span class="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded">
          Custom
        </span>

        <h3 class="font-semibold mt-3 text-lg">
          Aplikasi ERP Mobile
        </h3>

        <p class="text-gray-500 text-sm mt-2">
          Aplikasi manajemen bisnis terintegrasi untuk laporan dan operasional.
        </p>
            <button class="mt-3 text-green-600 text-sm hover:underline">
        Lihat Detail →
        </button>

      </div>

  
    </div>

  </div>

</section>

    <!-- PROCESS -->
    <section class="py-20 bg-gradient-to-b from-slate-50 to-slate-100 text-center">

      <h2 class="text-2xl font-bold mb-10">
        Proses Pembuatan Aplikasi
      </h2>

      <div class="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">

        <div class="bg-white p-6 rounded-xl shadow">
          1. Analisis
        </div>

        <div class="bg-white p-6 rounded-xl shadow">
          2. UI/UX Design
        </div>

        <div class="bg-white p-6 rounded-xl shadow">
          3. Development
        </div>

        <div class="bg-white p-6 rounded-xl shadow">
          4. Launching
        </div>

      </div>

    </section>

    <!-- PRICING -->
    <section class="py-20 bg-white">

      <div class="text-center mb-12">
        <h2 class="text-3xl font-bold">
          Estimasi Biaya
        </h2>
        <p class="text-gray-500">
          Disesuaikan dengan fitur aplikasi
        </p>
      </div>

      <div class="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">

        <div class="p-8 border rounded-2xl shadow hover:shadow-xl transition">
          <h3 class="text-xl font-semibold mb-2">Basic App</h3>
          <p class="text-gray-400 mb-4">Mulai dari</p>
          <h2 class="text-3xl font-bold text-green-600">
            Rp 5 Juta
          </h2>
        </div>

        <div class="p-8 border rounded-2xl shadow hover:shadow-xl transition">
          <h3 class="text-xl font-semibold mb-2">Custom App</h3>
          <p class="text-gray-400 mb-4">Mulai dari</p>
          <h2 class="text-3xl font-bold text-green-600">
            Rp 10 Juta+
          </h2>
        </div>

      </div>

    </section>

    <!-- CTA -->
    <section class="py-20 text-center bg-green-600 text-white">

      <h2 class="text-3xl font-bold mb-4">
        Siap Punya Aplikasi Android?
      </h2>

      <p class="mb-6">
        Konsultasi gratis sekarang juga 🚀
      </p>

      <a href="https://wa.me/6281285897397"
        class="bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200">
        Hubungi Sekarang
      </a>

    </section>

  </div>
</template>