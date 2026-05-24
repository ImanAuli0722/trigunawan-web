<script setup>
import speedIcon from '@/assets/icon/fast.png'
import modernIcon from '@/assets/icon/modern.png'
import amanIcon from '@/assets/icon/aman.png'
</script>


<template>
  <div class="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 min-h-screen pt-24">

    <!-- HERO -->
    <section class="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-10 items-center py-20">

      <!-- TEXT -->
      <div>
        <h1 class="text-4xl md:text-5xl font-bold text-gray-800 leading-tight">
          Jasa Pembuatan Website Profesional
        </h1>

        <p class="text-gray-500 mt-4">
          Tingkatkan bisnis Anda dengan website modern, cepat, dan SEO friendly 
          untuk menarik lebih banyak pelanggan.
        </p>

        <div class="mt-6 flex gap-4">
          <a href="https://wa.me/6281285897397"
            class="bg-blue-600 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-700 transition">
            Konsultasi Gratis
          </a>

          <a href="#layanan"
            class="border border-gray-300 px-6 py-3 rounded-lg hover:bg-gray-100 transition">
            Lihat Layanan
          </a>
        </div>
      </div>

      <!-- IMAGE -->
      <div>
        <img 
          src="https://images.unsplash.com/photo-1555066931-4365d14bab8c"
          class="rounded-xl shadow-xl"
        />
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

            <h3 class="font-semibold text-lg">Cepat & Responsive</h3>
            <p class="text-gray-500 text-sm mt-2">
            Website cepat dan optimal di semua perangkat
            </p>

        </div>

 

      <div class="bg-white p-6 rounded-xl shadow hover:shadow-xl transition group">
         <img 
                :src="modernIcon"s
                class="w-12 mb-3 transition duration-300 
                    group-hover:scale-110"
            />

        <h3 class="font-semibold text-lg">Design Modern</h3>
        <p class="text-gray-500 text-sm mt-2">
          UI/UX mengikuti tren terbaru
        </p>
      </div>

      <div class="bg-white p-6 rounded-xl shadow hover:shadow-xl transition group">
          <img 
                :src="amanIcon"s
                class="w-12 mb-3 transition duration-300 
                    group-hover:scale-110"
            />

        <h3 class="font-semibold text-lg">Aman & SEO</h3>
        <p class="text-gray-500 text-sm mt-2">
          Optimasi Google dan keamanan maksimal
        </p>
      </div>

    </section>

    <!-- LAYANAN -->
  <section id="layanan" class="py-20 bg-white">

  <!-- HEADER -->
  <div class="max-w-6xl mx-auto px-6 text-center mb-14">
    <h2 class="text-3xl md:text-4xl font-bold text-gray-800">
      Layanan Website Kami
    </h2>
    <p class="text-gray-500 mt-3">
      Solusi lengkap untuk kebutuhan digital bisnis Anda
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
            d="M3 5h18M3 12h18M3 19h18"/>
        </svg>

      </div>

      <h3 class="font-semibold text-lg mb-2 text-gray-800 group-hover:text-green-600 transition">
        Company Profile
      </h3>

      <p class="text-gray-500 text-sm">
        Website profesional untuk meningkatkan branding bisnis Anda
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
            d="M9 17v-6h13M9 17l-4-4m4 4l-4 4"/>
        </svg>

      </div>

      <h3 class="font-semibold text-lg mb-2 text-gray-800 group-hover:text-green-600 transition">
        Landing Page
      </h3>

      <p class="text-gray-500 text-sm">
        Dirancang khusus untuk meningkatkan conversion & penjualan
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
            d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>
        </svg>

      </div>

      <h3 class="font-semibold text-lg mb-2 text-gray-800 group-hover:text-green-600 transition">
        Web Aplikasi
      </h3>

      <p class="text-gray-500 text-sm">
        Sistem custom sesuai kebutuhan bisnis Anda secara fleksibel
      </p>
    </div>

  </div>

</section>

    <!-- IMAGE SECTION -->
    <section class="py-20 px-6 max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">

      <img 
        src="https://images.unsplash.com/photo-1498050108023-c5249f4df085"
        class="rounded-xl shadow-lg"
      />

      <div>
        <h2 class="text-3xl font-bold text-gray-800">
          Kenapa Pilih Kami?
        </h2>

        <p class="text-gray-500 mt-4">
          Kami fokus memberikan solusi terbaik dengan teknologi terbaru
          untuk mendukung pertumbuhan bisnis Anda.
        </p>

        <ul class="mt-6 space-y-2 text-gray-600">
          <li>✔️ Tim profesional & berpengalaman</li>
          <li>✔️ Support cepat & responsif</li>
          <li>✔️ Harga terjangkau</li>
        </ul>
      </div>

    </section>

<!-- HARGA -->
<section id="harga" class="py-24 px-6 bg-gradient-to-b from-slate-50 to-slate-100">

  <div class="text-center mb-14">
    <h2 class="text-3xl md:text-4xl font-bold text-gray-800">
      Paket Harga Website
    </h2>
    <p class="text-gray-500 mt-3">
      Pilih paket sesuai kebutuhan bisnis Anda
    </p>
  </div>

  <div class="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">

    <!-- BASIC -->
    <div class="bg-white rounded-2xl shadow p-8 hover:shadow-xl transition">
      <h3 class="text-xl font-semibold mb-2">Basic</h3>
      <p class="text-gray-400 text-sm mb-4">Untuk UMKM / personal</p>

      <h2 class="text-3xl font-bold text-gray-800 mb-6">
        Rp 1.500.000
      </h2>

      <ul class="space-y-3 text-gray-600 text-sm">
        <li>✔️ 1 Halaman (Landing Page)</li>
        <li>✔️ Responsive Mobile</li>
        <li>✔️ Domain + Hosting 1 Tahun</li>
        <li>✔️ WhatsApp Button</li>
        <li>✔️ Basic SEO</li>
      </ul>

      <a href="https://wa.me/6281285897397"
        class="block mt-6 text-center bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-900">
        Pilih Paket
      </a>
    </div>

    <!-- STANDARD (BEST) -->
    <div class="bg-blue-600 text-white rounded-2xl shadow-xl p-8 scale-105">

      <p class="bg-white text-blue-600 text-xs px-3 py-1 rounded-full inline-block mb-3">
        Paling Populer
      </p>

      <h3 class="text-xl font-semibold mb-2">Standard</h3>
      <p class="text-blue-100 text-sm mb-4">Untuk bisnis berkembang</p>

      <h2 class="text-3xl font-bold mb-6">
        Rp 3.000.000
      </h2>

      <ul class="space-y-3 text-sm">
        <li>✔️ 3–5 Halaman Website</li>
        <li>✔️ Design Custom</li>
        <li>✔️ Domain + Hosting 1 Tahun</li>
        <li>✔️ SEO On-Page</li>
        <li>✔️ Form Kontak + WhatsApp</li>
        <li>✔️ Revisi 3x</li>
      </ul>

      <a href="https://wa.me/6281285897397"
        class="block mt-6 text-center bg-white text-blue-600 py-3 rounded-lg font-semibold hover:bg-gray-200">
        Pilih Paket
      </a>
    </div>

    <!-- PREMIUM -->
    <div class="bg-white rounded-2xl shadow p-8 hover:shadow-xl transition">
      <h3 class="text-xl font-semibold mb-2">Premium</h3>
      <p class="text-gray-400 text-sm mb-4">Untuk bisnis serius</p>

      <h2 class="text-3xl font-bold text-gray-800 mb-6">
        Rp 7.000.000+
      </h2>

      <ul class="space-y-3 text-gray-600 text-sm">
        <li>✔️ Unlimited Halaman</li>
        <li>✔️ Design Premium</li>
        <li>✔️ CMS Admin Panel</li>
        <li>✔️ SEO Advanced</li>
        <li>✔️ Integrasi API</li>
        <li>✔️ Support Prioritas</li>
      </ul>

      <a href="https://wa.me/6281285897397"
        class="block mt-6 text-center bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-900">
        Pilih Paket
      </a>
    </div>

  </div>

</section>

    <!-- CTA -->
    <section class="py-20 text-center bg-blue-600 text-white">
      <h2 class="text-3xl font-bold mb-4">
        Siap Punya Website Profesional?
      </h2>
      <p class="mb-6">Konsultasi gratis sekarang juga</p>

      <a href="https://wa.me/6281285897397"
        class="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200">
        Hubungi Sekarang
      </a>
    </section>


    
  </div>
</template>