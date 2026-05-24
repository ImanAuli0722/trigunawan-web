<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const projects = [
  {
    slug: 'erp-textile-system',
    title: 'ERP Textile System',
    category: 'ERP System',
    image: '/src/assets/img/erp.png',

    overview:
      'Sistem ERP modern untuk mengelola produksi, inventory, dan laporan secara real-time dalam satu platform terintegrasi.',

    problem:
      'Perusahaan masih menggunakan sistem manual yang menyebabkan keterlambatan data, human error, dan tidak efisien dalam monitoring produksi.',

    solution:
      'Kami membangun sistem ERP berbasis web yang mengintegrasikan seluruh proses bisnis dalam satu dashboard real-time.',

    result: {
      efficiency: '60%',
      accuracy: '95%',
      speed: '3x'
    },

    features: [
      'Real-time inventory tracking',
      'Dashboard analytics interaktif',
      'Multi user role system',
      'Auto report PDF & Excel',
      'Production monitoring system'
    ],

    tech: ['Laravel', 'Vue.js', 'MySQL', 'Tailwind CSS'],

    gallery: [
      '/src/assets/img/erpsystem.png',
      '/src/assets/img/erpsystem1.png',
      '/src/assets/img/erpsystem2.png'
    ]
  }
]

const project = computed(() =>
  projects.find(p => p.slug === route.params.slug)
)
</script>

<template>
<div v-if="project" class="bg-white text-gray-800">

  <!-- ================= HERO PREMIUM ================= -->
  <section class="relative bg-gradient-to-br from-slate-900 to-blue-900 text-white py-28 px-6 text-center">

    <span class="text-xs bg-white/20 px-3 py-1 rounded-full">
      {{ project.category }}
    </span>

    <h1 class="text-4xl md:text-5xl font-bold mt-4">
      {{ project.title }}
    </h1>

    <p class="text-gray-200 mt-4 max-w-2xl mx-auto">
      {{ project.overview }}
    </p>

    <!-- CTA -->
    <button class="mt-6 bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100">
      Konsultasi Project Serupa
    </button>

  </section>

  <!-- ================= OVERVIEW ================= -->
  <section class="max-w-5xl mx-auto px-6 py-14">

    <h2 class="text-2xl font-bold mb-4">Overview</h2>
    <p class="text-gray-600 leading-relaxed">
      {{ project.overview }}
    </p>

  </section>

  <!-- ================= PROBLEM / SOLUTION ================= -->
  <section class="max-w-5xl mx-auto px-6 grid md:grid-cols-2 gap-6">

    <div class="bg-red-50 p-6 rounded-xl border border-red-100">
      <h3 class="text-red-600 font-bold">Problem</h3>
      <p class="mt-2 text-gray-700">{{ project.problem }}</p>
    </div>

    <div class="bg-green-50 p-6 rounded-xl border border-green-100">
      <h3 class="text-green-600 font-bold">Solution</h3>
      <p class="mt-2 text-gray-700">{{ project.solution }}</p>
    </div>

  </section>

  <!-- ================= FEATURES ================= -->
  <section class="max-w-5xl mx-auto px-6 py-14">

    <h2 class="text-2xl font-bold mb-6">Key Features</h2>

    <div class="grid md:grid-cols-2 gap-3">
      <div
        v-for="f in project.features"
        class="bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition"
      >
        ✔ {{ f }}
      </div>
    </div>

  </section>

  <!-- ================= TECH STACK ================= -->
  <section class="max-w-5xl mx-auto px-6 pb-14">

    <h2 class="text-2xl font-bold mb-4">Tech Stack</h2>

    <div class="flex flex-wrap gap-2">
      <span
        v-for="t in project.tech"
        class="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm"
      >
        {{ t }}
      </span>
    </div>

  </section>

  <!-- ================= GALLERY PREMIUM ================= -->
  <section class="max-w-6xl mx-auto px-6 pb-16">

    <h2 class="text-2xl font-bold mb-6 text-center">
      Project Preview
    </h2>

    <div class="grid md:grid-cols-3 gap-4">

      <img
        v-for="img in project.gallery"
        :src="img"
        class="rounded-xl shadow hover:scale-105 transition duration-300"
      />

    </div>

  </section>

  
  <!-- ================= RESULT (HIGHLIGHT) ================= -->
  <section class="bg-gray-600 text-white py-16 text-center mt-16">

    <h2 class="text-2xl font-bold">Impact & Results</h2>

    <div class="grid md:grid-cols-3 gap-8 mt-8 max-w-4xl mx-auto">

      <div>
        <h3 class="text-4xl font-bold">{{ project.result.efficiency }}</h3>
        <p>Efficiency Increase</p>
      </div>

      <div>
        <h3 class="text-4xl font-bold">{{ project.result.accuracy }}</h3>
        <p>Data Accuracy</p>
      </div>

      <div>
        <h3 class="text-4xl font-bold">{{ project.result.speed }}</h3>
        <p>Faster Processing</p>
      </div>

    </div>

  </section>


  <!-- ================= CTA FINAL ================= -->
  <section class="text-center py-20 bg-gray-50">

    <h2 class="text-3xl font-bold">
      Punya Sistem Seperti Ini?
    </h2>

    <p class="text-gray-600 mt-2">
      Kami siap bantu membangun solusi digital untuk bisnis Anda
    </p>

    <button class="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
      Mulai Konsultasi
    </button>

  </section>

</div>
</template>