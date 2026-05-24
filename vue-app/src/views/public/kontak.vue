<template>
  <section class="bg-slate-50">

    <!-- HERO CONTACT -->
    <div class="relative overflow-hidden bg-slate-900">

      <!-- BACKGROUND IMAGE -->
      <div class="absolute inset-0">
        <img
          src="/images/sliders/slide-02.jpg"
          alt="Contact PT Trigunawan"
          class="h-full w-full object-cover opacity-35"
        />
        <div class="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/85 to-slate-900/40"></div>
      </div>

      <!-- CONTENT -->
      <div class="relative mx-auto max-w-7xl px-6 py-24 md:py-32">
        <div class="max-w-3xl">
          <span class="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-white backdrop-blur">
            Contact Kami
          </span>

          <h1 class="mt-6 text-4xl font-extrabold leading-tight text-white md:text-6xl">
            Hubungi PT Trigunawan
          </h1>

          <p class="mt-6 text-base leading-8 text-slate-200 md:text-lg">
            Kami siap membantu Anda untuk mendapatkan informasi lebih lanjut
            mengenai perusahaan, produk textile, layanan, maupun peluang kerja sama.
          </p>
        </div>
      </div>

    </div>


    <!-- CONTACT INFO -->
    <div class="mx-auto max-w-7xl px-6 py-20">

      <div class="mb-12 text-center">
        <span class="inline-flex rounded-full bg-blue-100 px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-blue-700">
          Informasi Kontak
        </span>

        <h2 class="mt-5 text-3xl font-extrabold text-slate-900 md:text-4xl">
          Kami Siap Membantu Anda
        </h2>

        <p class="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">
          Silakan hubungi kami melalui informasi kontak berikut untuk kebutuhan
          pertanyaan, kerja sama, maupun informasi produk textile.
        </p>
      </div>

     <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">

        <!-- ALAMAT -->
        <div class="group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div class="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md transition group-hover:scale-105">
            <i class="fa fa-map-marker-alt text-lg"></i>
          </div>

          <h3 class="text-lg font-extrabold text-slate-900">
            Alamat Perusahaan
          </h3>

          <p class="mt-3 text-sm leading-7 text-slate-600">
            PT Trigunawan<br>
            Indonesia
          </p>

          <div class="mt-5 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            <i class="fa fa-location-dot"></i>
            Lokasi Perusahaan
          </div>
        </div>


        <!-- TELEPON -->
        <div class="group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div class="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-600 text-white shadow-md transition group-hover:scale-105">
            <i class="fa fa-phone text-lg"></i>
          </div>

          <h3 class="text-lg font-extrabold text-slate-900">
            Telepon
          </h3>

          <p class="mt-3 text-sm leading-7 text-slate-600">
            (022)-12345678<br>
             (022)-6543210<br>
            Senin - Sabtu
          </p>

          <a
            href="tel:0226868408"
            class="mt-5 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700 transition hover:bg-green-100"
          >
            <i class="fa fa-phone"></i>
            Hubungi Sekarang
          </a>
        </div>

            <!-- WHATSAPP -->
            <div class="group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div class="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md transition group-hover:scale-105">
                <i class="fab fa-whatsapp text-xl"></i>
            </div>

            <h3 class="text-lg font-extrabold text-slate-900">
                WhatsApp
            </h3>

            <p class="mt-3 text-sm leading-7 text-slate-600">
                08xx-xxxx-xxxx<br>
                Layanan informasi produk textile
            </p>

            <a
                href="https://wa.me/628xxxxxxxxxx?text=Halo%20PT%20Oriental%20Textile%20Indonesia%2C%20saya%20ingin%20bertanya%20mengenai%20produk%20textile."
                target="_blank"
                class="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
            >
                <i class="fab fa-whatsapp"></i>
                Chat WhatsApp
            </a>
            </div>

        <!-- EMAIL -->
        <div class="group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div class="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-md transition group-hover:scale-105">
            <i class="fa fa-envelope text-lg"></i>
          </div>

          <h3 class="text-lg font-extrabold text-slate-900">
            Email
          </h3>

          <p class="mt-3 text-sm leading-7 text-slate-600">
            trigunawan@gmail.com
          </p>

          <a
            href="mailto:info@orientaltextile.co.id"
            class="mt-5 inline-flex items-center gap-2 rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 transition hover:bg-purple-100"
          >
            <i class="fa fa-paper-plane"></i>
            Kirim Email
          </a>
        </div>

      </div>

    </div>


    <!-- CONTACT FORM + MAP -->
    <div class="bg-white py-20">
      <div class="mx-auto max-w-7xl px-6">

        <div class="grid grid-cols-1 gap-8 lg:grid-cols-2">

          <!-- FORM CARD -->
          <div class="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm">

            <div class="mb-6">
              <span class="inline-flex rounded-full bg-blue-100 px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-blue-700">
                Kirim Pesan
              </span>

              <h2 class="mt-4 text-2xl font-extrabold text-slate-900">
                Sampaikan Pertanyaan Anda
              </h2>

              <p class="mt-2 text-sm leading-6 text-slate-600">
                Lengkapi formulir berikut untuk menghubungi kami. Tim kami akan
                menindaklanjuti pesan Anda sesuai kebutuhan.
              </p>
            </div>

            <form class="space-y-4">

              <div>
                <label class="mb-2 block text-sm font-bold text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  placeholder="Masukkan nama lengkap"
                  class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-bold text-slate-700">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Masukkan alamat email"
                  class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-bold text-slate-700">
                  Subjek
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Informasi produk textile"
                  class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-bold text-slate-700">
                  Pesan
                </label>
                <textarea
                  rows="5"
                  placeholder="Tulis pesan Anda di sini..."
                  class="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                ></textarea>
              </div>

              <button
                type="button"
                class="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-blue-700 hover:shadow-lg"
              >
                <i class="fa fa-paper-plane"></i>
                Kirim Pesan
              </button>

            </form>

          </div>


          <!-- MAP / BUSINESS INFO -->
          <div class="space-y-6">

            <!-- MAP PLACEHOLDER -->
            <div class="overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-100 shadow-sm">
              <div class="flex h-[360px] items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                <div class="text-center">
                  <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md">
                    <i class="fa fa-map-location-dot text-2xl"></i>
                  </div>

                  <h3 class="text-lg font-extrabold text-slate-800">
                    Lokasi Perusahaan
                  </h3>

                  <p class="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    Area ini dapat diisi dengan Google Maps lokasi perusahaan.
                  </p>
                </div>
              </div>
            </div>

            <!-- OFFICE HOURS -->
            <div class="rounded-[2rem] border border-slate-200 bg-slate-900 p-7 text-white shadow-sm">

              <div class="mb-5 flex items-center justify-between">
                <div>
                  <p class="text-xs font-extrabold uppercase tracking-wide text-slate-400">
                    Jam Operasional
                  </p>

                  <h3 class="mt-1 text-xl font-extrabold">
                    Waktu Layanan
                  </h3>
                </div>

                <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
                  <i class="fa fa-clock"></i>
                </div>
              </div>

              <div class="space-y-3">

                <div class="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                  <span class="text-sm font-semibold text-slate-200">
                    Senin - Sabtu
                  </span>
                  <span class="text-sm font-extrabold text-white">
                    08.00 - 17.00
                  </span>
                </div>

                <div class="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                  <span class="text-sm font-semibold text-slate-200">
                    Minggu
                  </span>
                  <span class="text-sm font-extrabold text-white">
                    Tutup
                  </span>
                </div>

              </div>

              <p class="mt-5 text-sm leading-6 text-slate-300">
                Untuk informasi kerja sama, pemesanan, atau kebutuhan produk textile,
                silakan hubungi kami melalui telepon atau email resmi perusahaan.
              </p>

            </div>

          </div>

        </div>

      </div>
    </div>


    <!-- CTA -->
    <div class="bg-slate-900 py-16">
      <div class="mx-auto max-w-5xl px-6 text-center">

        <h2 class="text-3xl font-extrabold text-white md:text-4xl">
          Siap Bekerja Sama dengan Kami?
        </h2>

        <p class="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-300">
          Hubungi PT Trigunawan untuk informasi lebih lanjut
          mengenai produk textile, layanan, dan peluang kerja sama.
        </p>

        <div class="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href="tel:0226868408"
            class="inline-flex rounded-2xl bg-blue-600 px-7 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-blue-700"
          >
            Hubungi Kami
          </a>

          <a
            href="mailto:info@orientaltextile.co.id"
            class="inline-flex rounded-2xl border border-white/20 bg-white/10 px-7 py-3 text-sm font-extrabold text-white transition hover:bg-white/20"
          >
            Kirim Email
          </a>
        </div>

      </div>
    </div>

<!-- FLOATING WHATSAPP BUTTON -->
<a
  href="https://wa.me/628xxxxxxxxxx?text=Halo%20PT%20Oriental%20Textile%20Indonesia%2C%20saya%20ingin%20bertanya%20mengenai%20produk%20textile."
  target="_blank"
  class="fixed bottom-6 right-6 z-[9999] group"
>
  <div class="relative">

    <!-- PULSE EFFECT -->
    <span class="absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-40"></span>

    <!-- BUTTON -->
    <div class="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-2xl transition hover:scale-110 hover:bg-emerald-600">
      <i class="fab fa-whatsapp text-3xl"></i>
    </div>

    <!-- TOOLTIP -->
    <div class="absolute bottom-2 right-20 hidden whitespace-nowrap rounded-2xl bg-slate-900 px-4 py-2 text-sm font-bold text-white shadow-lg group-hover:block">
      Chat WhatsApp
    </div>

  </div>
</a>

  </section>
</template>