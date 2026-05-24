<script setup>
const erp = [
  {
    name: 'ERP Basic',
    price: '25.000.000',
    desc: 'Sistem manajemen bisnis dasar',
    features: ['Inventory system', 'Dashboard admin', 'User management']
  },
  {
    name: 'ERP Standar',
    price: '40.000.000+',
    desc: 'Sistem ERP lengkap perusahaan',
    features: ['Multi module', 'Real-time data', 'API integration']
  },
    {
    name: 'ERP Custom',
    price: '-',
    desc: 'Sistem ERP lengkap perusahaan',
    features: ['Multi module', 'Real-time data', 'API integration']
  }
]

const web = [
  {
    name: 'Basic',
    price: '1.500.000',
    desc: 'Website simple untuk branding',
    features: ['1-3 halaman', 'Responsive', 'SEO basic']
  },
  {
    name: 'Standar',
    price: '3.000.000',
    desc: 'Website profesional bisnis berkembang',
    features: ['1-2 halaman', 'CMS', 'SEO optimasi']
  },
    {
    name: 'Premium',
    price: '7.000.000',
    desc: 'Website profesional bisnis serius',
    features: ['3-5 halaman', 'CMS', 'SEO optimasi']
  }
]

const android = [
  {
    name: 'Android Basic',
    price: '5.000.000',
    desc: 'Aplikasi sederhana bisnis',
    features: ['Login system', 'API integration', 'UI modern']
  },
  {
    name: 'Android Advanced',
    price: '10.000.000+',
    desc: 'Aplikasi custom kompleks',
    features: ['Realtime data', 'Push notification', 'Scalable system']
  }
]
</script>

<template>
<div class="bg-white">

  <!-- HERO -->
  <section class="text-center py-24 bg-gradient-to-br from-slate-900 to-blue-900 text-white px-6">
    <h1 class="text-4xl font-bold">Pricing Layanan Kami</h1>
    <p class="text-gray-200 mt-3">ERP, Website, dan Android App</p>
  </section>

  <!-- ================= ERP ================= -->
  <section class="max-w-6xl mx-auto px-6 py-16">

  <!-- TITLE -->
  <h2 class="text-3xl font-bold text-blue-600 mb-3">
    ERP System
  </h2>

  <p class="text-gray-600 max-w-3xl mb-10 leading-relaxed">
    ERP (Enterprise Resource Planning) adalah sistem terintegrasi untuk mengelola seluruh operasional bisnis
    seperti produksi, inventory, keuangan, dan laporan dalam satu sistem.
    Tersedia dalam bentuk Web dan Desktop sesuai kebutuhan perusahaan.
  </p>

  <!-- PRICE CARDS -->
  <div class="grid md:grid-cols-2 gap-8">

    <!-- WEB ERP -->
    <div class="border rounded-2xl p-6 shadow hover:shadow-xl transition">

      <h3 class="text-xl font-bold text-blue-700">
        🌐 Web Based ERP
      </h3>

      <p class="text-gray-500 mt-2">
        Sistem ERP berbasis web (online & cloud)
      </p>

      <!-- HARGA -->
      <div class="my-6 text-center">
        <p class="text-sm text-gray-400">Mulai dari</p>
        <h1 class="text-4xl font-bold text-blue-600">
          Rp 25.000.000
        </h1>
      </div>

      <ul class="text-sm text-gray-700 space-y-2">
        <li>✔ Akses online dari mana saja</li>
        <li>✔ Real-time data</li>
        <li>✔ Multi user system</li>
        <li>✔ Cloud hosting</li>
      </ul>

 <a
  href="https://wa.me/6281285897397?text=Halo%20saya%20ingin%20paket%20Web%20ERP%20(15JT)"
  target="_blank"
  class="w-full mt-6 bg-green-800 text-white py-2 rounded-lg hover:bg-black block text-center"
>
  Pilih Desktop ERP
</a>

    </div>

    <!-- DESKTOP ERP -->
    <div class="border rounded-2xl p-6 shadow hover:shadow-xl transition">

      <h3 class="text-xl font-bold text-gray-800">
        🖥️ Desktop ERP
      </h3>

      <p class="text-gray-500 mt-2">
        Sistem ERP offline dengan performa tinggi
      </p>

      <!-- HARGA -->
      <div class="my-6 text-center">
        <p class="text-sm text-gray-400">Mulai dari</p>
        <h1 class="text-4xl font-bold text-gray-800">
          Rp 25.000.000
        </h1>
      </div>

      <ul class="text-sm text-gray-700 space-y-2">
        <li>✔ Offline mode</li>
        <li>✔ High performance system</li>
        <li>✔ Database lokal / server internal</li>
        <li>✔ Security lebih tinggi</li>
      </ul>

    <a
  href="https://wa.me/6281285897397?text=Halo%20saya%20ingin%20paket%20Desktop%20ERP%20(15JT)"
  target="_blank"
  class="w-full mt-6 bg-green-800 text-white py-2 rounded-lg hover:bg-black block text-center"
>
  Pilih Desktop ERP
</a>

    </div>

  </div>

  <!-- VALUE -->
  <div class="bg-blue-600 text-white p-8 rounded-2xl text-center mt-12">

    <h3 class="text-2xl font-bold">
      Solusi ERP Untuk Perusahaan
    </h3>

    <p class="mt-2 text-gray-100 max-w-2xl mx-auto">
      Tingkatkan efisiensi operasional, kurangi human error, dan dapatkan data real-time untuk pengambilan keputusan bisnis.
    </p>

  </div>

</section>

  <!-- ================= WEB ================= -->
  <section class="max-w-6xl mx-auto px-6 py-16 bg-gray-50">

    <h2 class="text-2xl font-bold text-green-600 mb-6">
      Website Development
    </h2>

    <div class="grid md:grid-cols-2 gap-6">

      <div v-for="p in web" class="border rounded-2xl p-6 shadow hover:shadow-xl transition">

        <h3 class="font-bold text-xl">{{ p.name }}</h3>
        <p class="text-gray-500 mt-1">{{ p.desc }}</p>

        <p class="text-2xl font-bold text-green-600 my-4">
          Rp {{ p.price }}
        </p>

        <ul class="text-sm text-gray-700 space-y-1">
          <li v-for="f in p.features">✔ {{ f }}</li>
        </ul>

     <a
        href="https://wa.me/6281285897397?text=Halo%20saya%20ingin%20paket%20Website%20"
        target="_blank"
        class="w-full mt-6 bg-green-800 text-white py-2 rounded-lg hover:bg-black block text-center"
        >
        Pilih Paket
        </a>

      </div>

    </div>
  </section>

  <!-- ================= ANDROID ================= -->
  <section class="max-w-6xl mx-auto px-6 py-16">

    <h2 class="text-2xl font-bold text-purple-600 mb-6">
      Android App
    </h2>

    <div class="grid md:grid-cols-2 gap-6">

      <div v-for="p in android" class="border rounded-2xl p-6 shadow hover:shadow-xl transition">

        <h3 class="font-bold text-xl">{{ p.name }}</h3>
        <p class="text-gray-500 mt-1">{{ p.desc }}</p>

        <p class="text-2xl font-bold text-purple-600 my-4">
          Rp {{ p.price }}
        </p>

        <ul class="text-sm text-gray-700 space-y-1">
          <li v-for="f in p.features">✔ {{ f }}</li>
        </ul>

       
            <a
        href="https://wa.me/6281285897397?text=Halo%20saya%20ingin%20paket%20Android%20"
        target="_blank"
        class="w-full mt-6 bg-purple-600 text-white py-2 rounded-lg hover:bg-black block text-center"
        >
        Pilih Android
        </a>

      </div>

    </div>
  </section>

  <!-- CTA -->
    <section class="py-20 text-center bg-gray-600 text-white">
      <h2 class="text-3xl font-bold mb-4">
      Butuh Sistem Custom?
      </h2>
      <p class="mb-6"> Kami siap bantu sesuai kebutuhan bisnis Anda</p>

      <a href="https://wa.me/6281285897397"
        class="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200">
        Hubungi Sekarang
      </a>
    </section>



</div>
</template>