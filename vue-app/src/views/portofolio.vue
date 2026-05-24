<script setup>
import { ref, computed } from 'vue'

/* =====================
   STATE
===================== */
const activeFilter = ref('all')
const search = ref('')
const selectedProject = ref(null)

/* =====================
   FILTER
===================== */
const filters = [
  { label: 'Semua', value: 'all' },
  { label: 'Website', value: 'web' },
  { label: 'Mobile', value: 'android' },
  { label: 'ERP', value: 'erp' }
]

/* =====================
   PORTFOLIO DATA
===================== */
const portfolios = [
  {
    title: 'ERP Textile System',
    category: 'erp',
    image: '/src/assets/img/erptextile.webp',
    desc: 'Sistem ERP produksi & inventory real-time',
    problem: 'Manajemen stok manual tidak efisien',
    solution: 'Digitalisasi sistem ERP terintegrasi',
    result: 'Efisiensi naik 60%',
    tech: ['Laravel', 'Vue', 'Vb.net','Sql Server']
  },
  {
    title: 'Booking Salon App',
    category: 'android',
    image: '/src/assets/img/booking.jpg',
    desc: 'Aplikasi booking dengan notifikasi realtime',
    problem: 'Booking masih manual via chat',
    solution: 'Aplikasi booking otomatis',
    result: 'Booking meningkat 2x lipat',
  tech: ['Laravel', 'Vue', 'Vb.net','Sql Server','Nede.Js']
  },
  {
    title: 'Company Profile Website',
    category: 'web',
    image: '/src/assets/img/company.jfif',
    desc: 'Website profesional untuk branding bisnis',
    problem: 'Brand kurang dikenal online',
    solution: 'Website company profile modern',
    result: 'Traffic meningkat 300%',
    tech: ['Vue', 'Tailwind']
  },
 {
    title: 'Trading',
    category: 'erp',
    image: '/src/assets/img/trading.png',
    desc: 'Trading profesional untuk branding bisnis',
    problem: 'Manajemen stok manual tidak efisien',
    solution: 'Digitalisasi sistem ERP terintegrasi',
    result: 'Traffic meningkat 300%',
  tech: ['Laravel', 'Vue', 'Vb.net','Sql Server']
  }
]

/* =====================
   FILTERED DATA
===================== */
const filteredPortfolio = computed(() => {
  let data = portfolios

  if (activeFilter.value !== 'all') {
    data = data.filter(p => p.category === activeFilter.value)
  }

  if (search.value) {
    data = data.filter(p =>
      p.title.toLowerCase().includes(search.value.toLowerCase())
    )
  }

  return data
})

/* =====================
   MODAL
===================== */
const openModal = (item) => selectedProject.value = item
const closeModal = () => selectedProject.value = null
</script>

<template>
<div class="bg-white text-gray-800">

<!-- ================= HERO ================= -->
<section class="text-center py-24 bg-gradient-to-br from-slate-50 to-blue-50 px-6">
  <h1 class="text-5xl font-bold">
    We Build Digital Products That Grow Businesses
  </h1>
  <p class="mt-4 text-gray-600 max-w-2xl mx-auto">
    Website, Mobile App, ERP System & Digital Solution untuk meningkatkan bisnis Anda
  </p>

  <div class="mt-6 flex justify-center gap-4">
    <button class="bg-blue-600 text-white px-6 py-3 rounded-lg">
      Lihat Portfolio
    </button>
    <button class="border px-6 py-3 rounded-lg">
      Konsultasi Gratis
    </button>
  </div>
</section>

<!-- ================= TRUST ================= -->
<section class="grid grid-cols-2 md:grid-cols-4 text-center py-12 max-w-6xl mx-auto">
  <div>
    <h2 class="text-3xl font-bold text-blue-600">50+</h2>
    <p>Projects</p>
  </div>
  <div>
    <h2 class="text-3xl font-bold text-blue-600">30+</h2>
    <p>Clients</p>
  </div>
  <div>
    <h2 class="text-3xl font-bold text-blue-600">5+</h2>
    <p>Years Experience</p>
  </div>
  <div>
    <h2 class="text-3xl font-bold text-blue-600">100%</h2>
    <p>On Time Delivery</p>
  </div>
</section>
<!-- ================= FEATURED CASE (PRO VERSION) ================= -->
<section class="max-w-6xl mx-auto px-6 mb-24">

  <!-- TITLE -->
  <div class="text-center mb-10">
    <span class="text-blue-600 font-semibold text-sm tracking-wide">
      FEATURED PROJECT
    </span>

    <h2 class="text-3xl font-bold mt-2">
      Case Study Unggulan Kami
    </h2>

    <p class="text-gray-500 mt-2 max-w-2xl mx-auto">
      Project terbaik yang menunjukkan kemampuan kami dalam membangun sistem digital skala bisnis
    </p>
  </div>

  <!-- CARD (DYNAMIC ROUTE VERSION) -->
  <router-link
    :to="{ name: 'portfolio-detail', params: { slug: 'erp-textile-system' } }"
    class="group block bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition duration-500"
  >

    <div class="md:flex">

      <!-- IMAGE -->
      <div class="md:w-1/2 overflow-hidden">
        <img
          src="/src/assets/img/erptextile.webp"
          class="h-72 w-full object-cover group-hover:scale-105 transition duration-500"
        />
      </div>

      <!-- CONTENT -->
      <div class="p-8 md:w-1/2 flex flex-col justify-center">

        <!-- BADGE -->
        <span class="text-xs bg-blue-100 text-blue-600 px-3 py-1 rounded-full w-fit">
          ERP System
        </span>

        <!-- TITLE -->
        <h3 class="text-2xl font-bold mt-3 group-hover:text-blue-600 transition">
          ERP Textile System
        </h3>

        <!-- DESCRIPTION -->
        <p class="text-gray-600 mt-3 leading-relaxed">
          Sistem digital untuk mengelola produksi, inventory, dan laporan secara real-time dalam satu platform terintegrasi.
        </p>

        <!-- KEY POINTS -->
        <div class="mt-5 space-y-2 text-sm text-gray-700">
          <p>✔ Eliminasi proses manual</p>
          <p>✔ Monitoring produksi real-time</p>
          <p>✔ Integrasi data antar divisi</p>
        </div>

        <!-- RESULT -->
        <div class="mt-6 grid grid-cols-3 gap-4 text-center">

          <div>
            <p class="text-blue-600 font-bold text-lg">60%</p>
            <p class="text-xs text-gray-500">Efisiensi</p>
          </div>

          <div>
            <p class="text-blue-600 font-bold text-lg">95%</p>
            <p class="text-xs text-gray-500">Akurasi</p>
          </div>

          <div>
            <p class="text-blue-600 font-bold text-lg">3x</p>
            <p class="text-xs text-gray-500">Lebih Cepat</p>
          </div>

        </div>

        <!-- CTA -->
        <div class="mt-6 flex items-center gap-2 text-blue-600 font-semibold group-hover:gap-3 transition">
          Lihat Case Study
          <span>→</span>
        </div>

      </div>

    </div>

  </router-link>

</section>
<!-- ================= SEARCH + FILTER ================= -->
<section class="max-w-6xl mx-auto px-6">
  <input v-model="search"
    placeholder="Cari project..."
    class="w-full md:w-96 border px-4 py-2 rounded-lg mb-6"
  />

  <div class="flex gap-2 flex-wrap mb-8">
    <button
      v-for="f in filters"
      :key="f.value"
      @click="activeFilter = f.value"
      class="px-4 py-2 rounded-full border text-sm"
      :class="activeFilter === f.value ? 'bg-blue-600 text-white' : ''"
    >
      {{ f.label }}
    </button>
  </div>
</section>

<!-- ================= PORTFOLIO GRID ================= -->
<section class="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-6 pb-20">

  <div v-for="(item, i) in filteredPortfolio"
    :key="i"
    @click="openModal(item)"
    class="group cursor-pointer rounded-xl overflow-hidden shadow hover:shadow-xl transition">

    <img :src="item.image" class="h-56 w-full object-cover group-hover:scale-110 transition"/>

    <div class="p-4">
      <h3 class="font-bold">{{ item.title }}</h3>
      <p class="text-sm text-gray-500">{{ item.desc }}</p>

      <div class="flex flex-wrap gap-1 mt-2">
        <span v-for="t in item.tech"
          class="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded">
          {{ t }}
        </span>
      </div>
    </div>

  </div>

</section>

<!-- ================= PROCESS ================= -->
<section class="bg-gray-50 py-16 text-center">
  <h2 class="text-2xl font-bold mb-10">How We Work</h2>

  <div class="grid md:grid-cols-4 gap-6 max-w-6xl mx-auto px-6">
    <div>
      <h3 class="font-bold">1. Discovery</h3>
      <p class="text-sm text-gray-500">Analisa kebutuhan bisnis</p>
    </div>
    <div>
      <h3 class="font-bold">2. Design</h3>
      <p class="text-sm text-gray-500">UI/UX modern</p>
    </div>
    <div>
      <h3 class="font-bold">3. Development</h3>
      <p class="text-sm text-gray-500">Coding & system build</p>
    </div>
    <div>
      <h3 class="font-bold">4. Launch</h3>
      <p class="text-sm text-gray-500">Deploy & support</p>
    </div>
  </div>
</section>

<!-- ================= CTA ================= -->
<section class="text-center py-20 bg-gray-600 text-white">
  <h2 class="text-3xl font-bold">Punya Project Digital?</h2>
  <p class="mt-2">Kami bantu dari ide sampai launching</p>

  <button class="mt-6 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold">
    Hubungi Kami
  </button>
</section>

<!-- ================= MODAL ================= -->
<div v-if="selectedProject"
  class="fixed inset-0 bg-black/70 flex items-center justify-center p-4">

  <div class="bg-white max-w-lg w-full rounded-xl p-6 relative">

    <button @click="closeModal" class="absolute top-3 right-3">✕</button>

    <img :src="selectedProject.image" class="h-52 w-full object-cover rounded"/>

    <h2 class="text-xl font-bold mt-4">{{ selectedProject.title }}</h2>

    <p class="text-gray-600 mt-2">{{ selectedProject.desc }}</p>

    <div class="mt-4 text-sm space-y-1">
      <p><b>Problem:</b> {{ selectedProject.problem }}</p>
      <p><b>Solution:</b> {{ selectedProject.solution }}</p>
      <p><b>Result:</b> {{ selectedProject.result }}</p>
    </div>

    <button class="mt-5 w-full bg-blue-600 text-white py-2 rounded">
      Lihat Demo
    </button>

  </div>
</div>

</div>
</template>