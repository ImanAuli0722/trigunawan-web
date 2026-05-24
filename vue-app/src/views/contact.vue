<script setup>
import { ref } from 'vue'

const name = ref('')
const email = ref('')
const service = ref('')
const message = ref('')
const loading = ref(false)

const submitForm = async () => {
  loading.value = true

  try {
    await fetch('http://localhost:3000/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: name.value,
        email: email.value,
        service: service.value,
        message: message.value
      })
    })

    alert('Pesan berhasil dikirim!')
    
    name.value = ''
    email.value = ''
    service.value = ''
    message.value = ''

  } catch (err) {
    alert('Gagal mengirim pesan')
  }

  loading.value = false
}
</script>

<template>
<div class="bg-white">

  <!-- HERO -->
  <section class="text-center py-24 bg-gradient-to-br from-slate-900 to-blue-900 text-white px-6">

    <h1 class="text-4xl md:text-5xl font-bold">
      Let’s Build Something Great
    </h1>

    <p class="text-gray-200 mt-4 max-w-2xl mx-auto">
      Kami siap membantu Anda membangun Website, ERP System, dan Android App yang scalable & profesional
    </p>

  </section>

  <!-- CONTACT CONTENT -->
  <section class="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-12">

    <!-- LEFT: INFO + CTA -->
    <div>

      <h2 class="text-2xl font-bold mb-6">
        Hubungi Kami
      </h2>

      <p class="text-gray-600 leading-relaxed mb-6">
        Konsultasi gratis untuk kebutuhan digital bisnis Anda. Kami bantu mulai dari perencanaan, desain, hingga development.
      </p>

      <!-- CONTACT CARDS -->
      <div class="space-y-4">

        <div class="p-5 bg-gray-50 rounded-xl border">
          <p class="text-sm text-gray-500">WhatsApp</p>
          <a
            href="https://wa.me/6281285897397"
            target="_blank"
            class="text-green-600 font-bold text-lg"
          >
            0812-8589-7397
          </a>
        </div>

        <div class="p-5 bg-gray-50 rounded-xl border">
          <p class="text-sm text-gray-500">Email</p>
          <p class="font-semibold">support@restotech.id</p>
        </div>

        <div class="p-5 bg-gray-50 rounded-xl border">
          <p class="text-sm text-gray-500">Location</p>
          <p class="font-semibold">Indonesia</p>
        </div>

      </div>

      <!-- PRIMARY CTA -->
      <a
        href="https://wa.me/6281285897397?text=Halo%20saya%20ingin%20konsultasi%20project%20website/erp/android"
        target="_blank"
        class="mt-6 inline-block w-full text-center bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 font-semibold"
      >
        Chat WhatsApp Sekarang
      </a>

    </div>

    <!-- RIGHT: FORM -->
    <div class="bg-gray-50 p-8 rounded-2xl border shadow">

      <h2 class="text-2xl font-bold mb-6">
        Kirim Detail Project
      </h2>

  <form @submit.prevent="submitForm" class="space-y-4">

  <input
    v-model="name"
    type="text"
    placeholder="Nama Anda"
    class="w-full p-3 border rounded-lg"
    required
  />

  <input
    v-model="email"
    type="email"
    placeholder="Email Anda"
    class="w-full p-3 border rounded-lg"
    required
  />

  <select
    v-model="service"
    class="w-full p-3 border rounded-lg"
    required
  >
    <option value="">Pilih Layanan</option>
    <option>Website Development</option>
    <option>ERP System</option>
    <option>Android App</option>
  </select>

  <textarea
    v-model="message"
    rows="5"
    placeholder="Jelaskan kebutuhan project..."
    class="w-full p-3 border rounded-lg"
    required
  ></textarea>

  <button
    type="submit"
    class="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
  >
    {{ loading ? 'Mengirim...' : 'Kirim Pesan' }}
  </button>

</form>

    </div>

  </section>

  <!-- TRUST SECTION -->
  <section class="bg-gray-50 py-16">

    <div class="max-w-5xl mx-auto px-6 text-center">

      <h2 class="text-2xl font-bold">
        Kenapa Klien Memilih Kami?
      </h2>

      <div class="grid md:grid-cols-3 gap-6 mt-8 text-gray-600">

        <div class="p-4">
          ✔ Sistem scalable & modern
        </div>

        <div class="p-4">
          ✔ Support & maintenance
        </div>

        <div class="p-4">
          ✔ Konsultasi gratis sebelum mulai
        </div>

      </div>

    </div>

  </section>

  <!-- FINAL CTA -->
  <section class="text-center py-20">

    <h2 class="text-3xl font-bold">
      Siap Mulai Project Anda?
    </h2>

    <p class="text-gray-600 mt-2">
      Jangan ragu untuk diskusi dulu sebelum mulai
    </p>

    <a
      href="https://wa.me/6281285897397"
      target="_blank"
      class="mt-6 inline-block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
    >
      Konsultasi Gratis
    </a>

  </section>

</div>
</template>