<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import api from '@/services/api'

const currentSlide = ref(0)
const activeCategory = ref('All')
const keyword = ref('')
const catalogProducts = ref([])
const loadingCatalog = ref(false)
const catalogError = ref('')
const currentPageCatalog = ref(1)
const perPageCatalog = ref(25)

const selectedStatus = ref('All')
const selectedColor = ref('All')
const sortBy = ref('default')

let slideTimer = null

const slides = [
  {
    badge: 'PT Trigunawan',
    title: 'Premium Textile for Industrial Needs',
    desc: 'Produk textile berkualitas untuk mendukung kebutuhan industri dengan standar mutu yang konsisten.',
    image: '/images/sliders/slide-01.jpg'
  },
  {
    badge: 'Quality Textile Manufacturing',
    title: 'Kualitas, Ketepatan, dan Kepercayaan',
    desc: 'Kami menghadirkan produk textile yang rapi, kuat, dan dapat diandalkan untuk berbagai kebutuhan produksi.',
    image: '/images/sliders/slide-02.jpg'
  },
  {
    badge: 'Reliable Textile Partner',
    title: 'Mitra Textile Profesional',
    desc: 'Solusi textile terpercaya untuk kerja sama jangka panjang dengan pelayanan yang responsif dan profesional.',
    image: '/images/sliders/slide-03.jpg'
  }
]

const getImageUrl = (item) => {
  if (item.image_url) return item.image_url
  if (item.foto) return item.foto
  if (item.gambar) return item.gambar

  return '/images/catalog/default.jpg'
}

const fetchCatalogProducts = async () => {
  loadingCatalog.value = true
  catalogError.value = ''

  try {
const response = await api.get('/api/home/stokkainjadi')

    const data = Array.isArray(response.data)
      ? response.data
      : response.data.data || []

    catalogProducts.value = data.map((item) => ({
      id: item.id || item.Nolot,
      name: item.Kain || 'Produk Kain',
      category: item.Kelompok ||  'FINISH',
      warna:  item.Warna ||  '-',
      image: getImageUrl(item),
      stock: item.Roll || item.Qty || 0,
      kode: item.KodeWarna || '-'
    }))
  } catch (error) {
    catalogError.value = 'Gagal mengambil data katalog produk.'
    catalogProducts.value = []
  } finally {
    loadingCatalog.value = false
  }
}

const categories = computed(() => {
  const uniqueCategories = catalogProducts.value.map((item) => item.Kelompok)
  return ['All', ...new Set(uniqueCategories)]
})

const filteredProducts = computed(() => {
  let result = catalogProducts.value.filter((product) => {
    const matchCategory =
      activeCategory.value === 'All' || product.category === activeCategory.value

    const matchStatus =
      selectedStatus.value === 'All' ||
      (selectedStatus.value === 'Ready' && Number(product.stock) > 0) ||
      (selectedStatus.value === 'Kosong' && Number(product.stock) <= 0)

    const matchColor =
      selectedColor.value === 'All' || product.warna === selectedColor.value

    const searchText = `
      ${product.name}
      ${product.category}
      ${product.desc}
      ${product.kode}
      ${product.warna}
    `.toLowerCase()

    const matchKeyword = searchText.includes(keyword.value.toLowerCase())

    return matchCategory && matchStatus && matchColor && matchKeyword
  })

  if (sortBy.value === 'nama_asc') {
    result = result.sort((a, b) => a.name.localeCompare(b.name))
  }

  if (sortBy.value === 'nama_desc') {
    result = result.sort((a, b) => b.name.localeCompare(a.name))
  }

  if (sortBy.value === 'stok_terbanyak') {
    result = result.sort((a, b) => Number(b.stock) - Number(a.stock))
  }

  if (sortBy.value === 'stok_tersedikit') {
    result = result.sort((a, b) => Number(a.stock) - Number(b.stock))
  }

  return result
})

const totalCatalogItems = computed(() => filteredProducts.value.length)

const totalCatalogPages = computed(() => {
  return Math.ceil(totalCatalogItems.value / perPageCatalog.value) || 1
})

const paginatedProducts = computed(() => {
  const start = (currentPageCatalog.value - 1) * perPageCatalog.value
  const end = start + perPageCatalog.value

  return filteredProducts.value.slice(start, end)
})

const visibleCatalogPages = computed(() => {
  const pages = []
  const total = totalCatalogPages.value
  const current = currentPageCatalog.value

  let start = Math.max(current - 2, 1)
  let end = Math.min(start + 4, total)

  if (end - start < 4) {
    start = Math.max(end - 4, 1)
  }

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  return pages
})

const goToCatalogPage = (page) => {
  if (page < 1 || page > totalCatalogPages.value) return
  currentPageCatalog.value = page
}

const nextCatalogPage = () => {
  if (currentPageCatalog.value < totalCatalogPages.value) {
    currentPageCatalog.value++
  }
}

const prevCatalogPage = () => {
  if (currentPageCatalog.value > 1) {
    currentPageCatalog.value--
  }
}

watch([activeCategory, keyword], () => {
  currentPageCatalog.value = 1
})  

const resetFilter = () => {
  keyword.value = ''
  activeCategory.value = 'All'
  selectedStatus.value = 'All'
  selectedColor.value = 'All'
  sortBy.value = 'default'
}

const nextSlide = () => {
  currentSlide.value = (currentSlide.value + 1) % slides.length
}

const prevSlide = () => {
  currentSlide.value =
    currentSlide.value === 0 ? slides.length - 1 : currentSlide.value - 1
}

const goToSlide = (index) => {
  currentSlide.value = index
}

const colorOptions = computed(() => {
  const colors = catalogProducts.value
    .map((item) => item.warna)
    .filter((warna) => warna && warna !== '-')

  return ['All', ...new Set(colors)]
})

onMounted(() => {
  fetchCatalogProducts()

  slideTimer = setInterval(() => {
    nextSlide()
  }, 5000)
})

onUnmounted(() => {
  clearInterval(slideTimer)
})
</script>

<template>
  <div class="min-h-screen bg-slate-50">

    <!-- HERO SLIDER -->
    <section class="relative overflow-hidden bg-slate-950">
      <div class="relative h-[560px] w-full md:h-[700px]">

        <!-- IMAGE SLIDE -->
        <transition name="fade" mode="out-in">
          <img
            :key="currentSlide"
            :src="slides[currentSlide].image"
            :alt="slides[currentSlide].title"
            class="absolute inset-0 h-full w-full object-cover"
          />
        </transition>

        <!-- OVERLAY -->
        <div class="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-900/20"></div>

        <!-- CONTENT -->
        <div class="relative z-10 mx-auto flex h-full max-w-7xl items-center px-6">
          <div class="max-w-3xl">

            <transition name="fade-up" mode="out-in">
              <div :key="currentSlide">
                <span class="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-white backdrop-blur">
                  {{ slides[currentSlide].badge }}
                </span>

                <h1 class="mt-6 text-4xl font-extrabold leading-tight text-white md:text-6xl">
                  {{ slides[currentSlide].title }}
                </h1>

                <p class="mt-6 max-w-2xl text-base leading-8 text-slate-200 md:text-lg">
                  {{ slides[currentSlide].desc }}
                </p>

                <div class="mt-8 flex flex-wrap gap-3">
                  <a
                    href="#catalog"
                    class="rounded-2xl bg-blue-600 px-7 py-3 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl"
                  >
                    Lihat Katalog
                  </a>

                  <router-link
                    to="/kontak"
                    class="rounded-2xl border border-white/30 bg-white/10 px-7 py-3 text-sm font-extrabold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20"
                  >
                    Hubungi Marketing
                  </router-link>
                </div>
              </div>
            </transition>

          </div>
        </div>

        <!-- SLIDER BUTTON LEFT -->
        <button
          @click="prevSlide"
          class="absolute left-5 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
        >
          <i class="fa fa-chevron-left"></i>
        </button>

        <!-- SLIDER BUTTON RIGHT -->
        <button
          @click="nextSlide"
          class="absolute right-5 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
        >
          <i class="fa fa-chevron-right"></i>
        </button>

        <!-- DOTS -->
        <div class="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          <button
            v-for="(_, index) in slides"
            :key="index"
            @click="goToSlide(index)"
            class="h-2.5 rounded-full transition-all"
            :class="currentSlide === index
              ? 'w-10 bg-white'
              : 'w-2.5 bg-white/40 hover:bg-white/70'"
          ></button>
        </div>

      </div>
    </section>

    <!-- CATALOG SECTION -->
   <!-- CATALOG SECTION -->
<section id="catalog" class="bg-slate-50 py-20">
  <div class="mx-auto max-w-7xl px-6">

    <!-- TITLE -->
    <div class="mb-10">
      <span class="inline-flex rounded-full bg-blue-100 px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-blue-700">
        Product Catalog
      </span>

      <h2 class="mt-5 text-3xl font-extrabold leading-tight text-slate-900 md:text-4xl">
        Katalog Produk Textile
      </h2>

      <p class="mt-4 max-w-2xl text-base leading-7 text-slate-600">
        Pilih produk textile berkualitas dari PT Trigunawan.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-8 lg:grid-cols-4">

      <!-- LEFT FILTER SHOPEE STYLE -->
      <aside class="lg:col-span-1">
        <div class="sticky top-24 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">

          <div class="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 class="text-lg font-extrabold text-slate-900">
              Filter Produk
            </h3>

            <button
              @click="resetFilter"
              class="text-xs font-extrabold text-blue-600 hover:text-blue-800"
            >
              Reset
            </button>
          </div>

          <!-- SEARCH -->
          <div>
            <label class="mb-2 block text-sm font-bold text-slate-700">
              Cari Produk
            </label>

            <div class="relative">
              <i class="fa fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input
                v-model="keyword"
                type="text"
                placeholder="Cari kain..."
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          <!-- CATEGORY -->
          <div class="mt-7 border-t border-slate-100 pt-6">
            <h4 class="mb-4 text-sm font-extrabold text-slate-900">
              Kategori
            </h4>

            <div class="space-y-3">
              <label
                v-for="category in categories"
                :key="category"
                class="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-slate-50"
              >
                <input
                  v-model="activeCategory"
                  type="radio"
                  :value="category"
                  class="h-4 w-4 accent-blue-600"
                />

                <span class="text-sm font-semibold text-slate-600">
                  {{ category }}
                </span>
              </label>
            </div>
          </div>

          <!-- STATUS STOCK -->
          <div class="mt-7 border-t border-slate-100 pt-6">
            <h4 class="mb-4 text-sm font-extrabold text-slate-900">
              Ketersediaan
            </h4>

            <div class="space-y-3">
              <label class="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-slate-50">
                <input
                  v-model="selectedStatus"
                  type="radio"
                  value="All"
                  class="h-4 w-4 accent-blue-600"
                />
                <span class="text-sm font-semibold text-slate-600">
                  Semua
                </span>
              </label>

              <label class="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-slate-50">
                <input
                  v-model="selectedStatus"
                  type="radio"
                  value="Ready"
                  class="h-4 w-4 accent-blue-600"
                />
                <span class="text-sm font-semibold text-slate-600">
                  Ready Stock
                </span>
              </label>

              <label class="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-slate-50">
                <input
                  v-model="selectedStatus"
                  type="radio"
                  value="Kosong"
                  class="h-4 w-4 accent-blue-600"
                />
                <span class="text-sm font-semibold text-slate-600">
                  Stok Kosong
                </span>
              </label>
            </div>
          </div>

          <!-- WARNA -->
          <div class="mt-7 border-t border-slate-100 pt-6">
            <h4 class="mb-4 text-sm font-extrabold text-slate-900">
              Warna
            </h4>

            <select
              v-model="selectedColor"
              class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            >
              <option
                v-for="color in colorOptions"
                :key="color"
                :value="color"
              >
                {{ color === 'All' ? 'Semua Warna' : color }}
              </option>
            </select>
          </div>

        </div>
      </aside>

      <!-- RIGHT PRODUCT AREA -->
      <div class="lg:col-span-3">

        <!-- TOP BAR -->
        <div class="mb-6 flex flex-col justify-between gap-4 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center">
          <div>
            <p class="text-sm font-semibold text-slate-500">
              Menampilkan
              <span class="font-extrabold text-slate-900">
                {{ filteredProducts.length }}
              </span>
              produk
            </p>

            <p class="mt-1 text-xs font-semibold text-slate-400">
              Data catalog dari stok kain jadi
            </p>
          </div>

          <div class="flex items-center gap-3">
            <label class="text-sm font-bold text-slate-600">
              Urutkan
            </label>

            <select
              v-model="sortBy"
              class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            >
              <option value="default">Default</option>
              <option value="nama_asc">Nama A-Z</option>
              <option value="nama_desc">Nama Z-A</option>
              <option value="stok_terbanyak">Stok Terbanyak</option>
              <option value="stok_tersedikit">Stok Tersedikit</option>
            </select>
          </div>
        </div>

        <!-- LOADING -->
        <div
          v-if="loadingCatalog"
          class="grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-3"
        >
          <div
            v-for="index in 6"
            :key="index"
            class="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm"
          >
            <div class="h-64 animate-pulse bg-slate-200"></div>

            <div class="space-y-4 p-6">
              <div class="h-5 w-2/3 animate-pulse rounded bg-slate-200"></div>
              <div class="h-4 w-full animate-pulse rounded bg-slate-200"></div>
              <div class="h-4 w-3/4 animate-pulse rounded bg-slate-200"></div>
              <div class="h-10 w-full animate-pulse rounded-2xl bg-slate-200"></div>
            </div>
          </div>
        </div>

        <!-- ERROR -->
        <div
          v-else-if="catalogError"
          class="rounded-[2rem] border border-red-200 bg-red-50 p-10 text-center"
        >
          <h3 class="text-xl font-extrabold text-red-700">
            Data katalog gagal dimuat
          </h3>

          <p class="mt-2 text-sm text-red-600">
            {{ catalogError }}
          </p>

          <button
            @click="fetchCatalogProducts"
            class="mt-6 rounded-2xl bg-red-600 px-6 py-3 text-sm font-extrabold text-white transition hover:bg-red-700"
          >
            Muat Ulang
          </button>
        </div>

        <!-- PRODUCT GRID -->
        <div
          v-else-if="filteredProducts.length > 0"
          class="grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-3"
        >
          <div
            v-for="product in paginatedProducts"
            :key="product.id"
            class="group overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-2xl"
          >
            <div class="relative h-64 overflow-hidden bg-slate-200">
              <img
                :src="product.image"
                :alt="product.name"
                class="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />

              <div class="absolute left-4 top-4">
                <span class="rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-blue-700 shadow-sm backdrop-blur">
                  {{ product.category }}
                </span>
              </div>

              <div class="absolute right-4 top-4">
                <span class="rounded-full bg-slate-900/80 px-3 py-1 text-xs font-extrabold text-white backdrop-blur">
                  Stok: {{ product.stock }} {{ product.satuan }}
                </span>
              </div>
            </div>

            <div class="p-6">
              <h3 class="text-xl font-extrabold text-slate-900">
                {{ product.name }}
              </h3>

              <p class="mt-2 text-sm leading-6 text-slate-600">
                {{ product.desc }}
              </p>

              <div class="mt-5 grid grid-cols-2 gap-3">
                <div class="rounded-2xl bg-slate-50 p-3">
                  <p class="text-xs font-bold uppercase text-slate-400">
                    Kode
                  </p>
                  <p class="mt-1 text-sm font-extrabold text-slate-800">
                    {{ product.kode }}
                  </p>
                </div>

                <div class="rounded-2xl bg-slate-50 p-3">
                  <p class="text-xs font-bold uppercase text-slate-400">
                    Warna
                  </p>
                  <p class="mt-1 text-sm font-extrabold text-slate-800">
                    {{ product.warna }}
                  </p>
                </div>
              </div>

              <div class="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                <div>
                  <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Ketersediaan
                  </p>

                  <p
                    class="mt-1 text-sm font-extrabold"
                    :class="Number(product.stock) > 0 ? 'text-green-600' : 'text-red-600'"
                  >
                    {{ Number(product.stock) > 0 ? 'Ready Stock' : 'Stok Kosong' }}
                  </p>
                </div>

                <router-link
                  to="/kontak"
                  class="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-blue-700"
                >
                  Tanya
                  <i class="fa fa-arrow-right text-xs"></i>
                </router-link>
              </div>
            </div>
          </div>
        </div>

        <!-- EMPTY -->
        <div
          v-else
          class="rounded-[2rem] border border-dashed border-slate-300 bg-white p-10 text-center"
        >
          <h3 class="text-xl font-extrabold text-slate-900">
            Produk tidak ditemukan
          </h3>

          <p class="mt-2 text-sm text-slate-500">
            Coba ubah filter, kategori, warna, atau kata kunci pencarian.
          </p>
        </div>

        <!-- PAGINATION -->
        <div
          v-if="filteredProducts.length > perPageCatalog"
          class="mt-10 flex flex-col items-center justify-between gap-5 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm md:flex-row"
        >
          <div class="text-sm font-semibold text-slate-600">
            Menampilkan
            <span class="font-extrabold text-slate-900">
              {{ ((currentPageCatalog - 1) * perPageCatalog) + 1 }}
            </span>
            -
            <span class="font-extrabold text-slate-900">
              {{ Math.min(currentPageCatalog * perPageCatalog, totalCatalogItems) }}
            </span>
            dari
            <span class="font-extrabold text-slate-900">
              {{ totalCatalogItems }}
            </span>
            produk
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2">
            <button
              @click="prevCatalogPage"
              :disabled="currentPageCatalog === 1"
              class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-extrabold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Prev
            </button>

            <button
              v-for="page in visibleCatalogPages"
              :key="page"
              @click="goToCatalogPage(page)"
              class="h-10 min-w-10 rounded-xl px-4 text-sm font-extrabold transition"
              :class="currentPageCatalog === page
                ? 'bg-blue-600 text-white shadow-md'
                : 'border border-slate-200 text-slate-600 hover:bg-slate-100'"
            >
              {{ page }}
            </button>

            <button
              @click="nextCatalogPage"
              :disabled="currentPageCatalog === totalCatalogPages"
              class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-extrabold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>

      </div>
    </div>

  </div>
</section>

<!-- CATALOG BOTTOM ELEGANT SECTION -->
<section class="mt-16">
  <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">

    <!-- LEFT CTA -->
    <div class="lg:col-span-2 overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 p-8 text-white shadow-xl">
      <div class="flex flex-col justify-between gap-8 md:flex-row md:items-end">

        <div>
          <span class="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-blue-100 backdrop-blur">
            Textile Solution
          </span>

          <h3 class="mt-5 max-w-2xl text-3xl font-extrabold leading-tight md:text-4xl">
            Butuh Produk Textile untuk Kebutuhan Industri?
          </h3>

          <p class="mt-4 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
            Tim kami siap membantu memberikan informasi ketersediaan stok,
            spesifikasi kain, warna, dan kebutuhan pemesanan sesuai kebutuhan perusahaan Anda.
          </p>
        </div>

        <router-link
          to="/kontak"
          class="inline-flex w-fit items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-extrabold text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
        >
          Konsultasi Produk
          <i class="fa fa-arrow-right text-xs"></i>
        </router-link>

      </div>

      <div class="mt-8 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
        <div>
          <p class="text-2xl font-extrabold text-white">
            Quality
          </p>
          <p class="mt-1 text-sm text-slate-300">
            Produk terkontrol
          </p>
        </div>

        <div>
          <p class="text-2xl font-extrabold text-white">
            Ready
          </p>
          <p class="mt-1 text-sm text-slate-300">
            Info stok tersedia
          </p>
        </div>

        <div>
          <p class="text-2xl font-extrabold text-white">
            Support
          </p>
          <p class="mt-1 text-sm text-slate-300">
            Pelayanan responsif
          </p>
        </div>
      </div>
    </div>

    <!-- RIGHT BENEFIT CARD -->
    <div class="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm">
      <div class="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
        <i class="fa fa-shield-alt text-xl"></i>
      </div>

      <h3 class="text-2xl font-extrabold text-slate-900">
        Kenapa Memilih Kami?
      </h3>

      <div class="mt-6 space-y-4">

        <div class="flex items-start gap-3">
          <div class="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
            <i class="fa fa-check text-xs"></i>
          </div>
          <div>
            <h4 class="text-sm font-extrabold text-slate-800">
              Data Stok Terintegrasi
            </h4>
            <p class="mt-1 text-sm leading-6 text-slate-500">
              Catalog mengambil data langsung dari stok kain jadi.
            </p>
          </div>
        </div>

        <div class="flex items-start gap-3">
          <div class="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
            <i class="fa fa-check text-xs"></i>
          </div>
          <div>
            <h4 class="text-sm font-extrabold text-slate-800">
              Tampilan Profesional
            </h4>
            <p class="mt-1 text-sm leading-6 text-slate-500">
              Produk ditampilkan rapi seperti catalog ecommerce.
            </p>
          </div>
        </div>

        <div class="flex items-start gap-3">
          <div class="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
            <i class="fa fa-check text-xs"></i>
          </div>
          <div>
            <h4 class="text-sm font-extrabold text-slate-800">
              Mudah Dihubungi
            </h4>
            <p class="mt-1 text-sm leading-6 text-slate-500">
              Pengunjung dapat langsung bertanya melalui halaman kontak.
            </p>
          </div>
        </div>

      </div>
    </div>

  </div>
</section>

    <!-- FLOATING WHATSAPP BUTTON -->
    <a
      href="https://wa.me/628xxxxxxxxxx?text=Halo%20PT%20Trigunawan%2C%20saya%20ingin%20bertanya%20mengenai%20produk%20textile."
      target="_blank"
      class="fixed bottom-6 right-6 z-[9999] group"
    >
      <div class="relative">
        <span class="absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-40"></span>

        <div class="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-2xl transition hover:scale-110 hover:bg-emerald-600">
          <i class="fab fa-whatsapp text-3xl"></i>
        </div>

        <div class="absolute bottom-2 right-20 hidden whitespace-nowrap rounded-2xl bg-slate-900 px-4 py-2 text-sm font-bold text-white shadow-lg group-hover:block">
          Chat WhatsApp
        </div>
      </div>
    </a>

  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.fade-up-enter-active,
.fade-up-leave-active {
  transition: all 0.45s ease;
}

.fade-up-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.fade-up-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}
</style>