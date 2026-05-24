<script setup>
import { ref, onMounted,computed,nextTick  } from 'vue'
import api from '@/services/api'
import html2pdf from 'html2pdf.js'


const dataKas = ref([])
const loading = ref(false)
const openIndex = ref(null)
const detailKas = ref([])
const loadingDetail = ref(false)
const currentItem = ref(null)
const periode = ref('')

const approval = ref({
  dibuat_by: null,
  diperiksa_by: null,
  diketahui_by: null,
  disetujui_by: null
})

const userLogin = ref(null)
const userRole = ref(null)

const normalizeRole = (role) => {
  return String(role || '').trim().toLowerCase()
}

const hasRole = (...roles) => {
  return roles.map(normalizeRole).includes(normalizeRole(userRole.value))
}

const showPdfModal = ref(false)
const pdfRef = ref(null)

const totalDebit = (data = []) => {
  if (!Array.isArray(data)) return 0

  return data.reduce((sum, item) => {
    return sum + (Number(item.DEBIT ?? item.debit) || 0)
  }, 0)
}

const totalKredit = (data = []) => {
  if (!Array.isArray(data)) return 0

  return data.reduce((sum, item) => {
    return sum + (Number(item.KREDIT ?? item.kredit) || 0)
  }, 0)
}


const hitungSaldo = (item) => {
  const saldoAwal = Number(item.SALDOAWAL ?? item.saldoawal ?? item.saldoAwal) || 0
  const debit = Number(item.DEBIT ?? item.debit) || 0
  const kredit = Number(item.KREDIT ?? item.kredit) || 0

  return saldoAwal + debit - kredit
}


const saldoAkhir = () => {
  if (!detailKasWithSaldo.value.length) return 0

  return detailKasWithSaldo.value[detailKasWithSaldo.value.length - 1].SALDO_HITUNG
}

const detailKasWithSaldo = computed(() => {
  let saldoBerjalan = 0

  return detailKas.value.map((item, index) => {
    const debit = Number(item.DEBIT ?? item.debit) || 0
    const kredit = Number(item.KREDIT ?? item.kredit) || 0

    const saldoAwal = Number(
      item.SALDOAWAL ??
      item.saldoawal ??
      item.SALDO ??
      item.saldo
    ) || 0

    // Baris pertama dianggap sebagai saldo awal
    if (index === 0) {
      saldoBerjalan = saldoAwal + debit - kredit
    } else {
      saldoBerjalan = saldoBerjalan + debit - kredit
    }

    return {
      ...item,
      SALDO_HITUNG: saldoBerjalan
    }
  })
})

const badge = (val) => {
  return val
    ? 'bg-green-500 text-white px-2 py-1 rounded text-xs'
    : 'bg-gray-300 text-white px-2 py-1 rounded text-xs'
}

// ambil data
const getData = async () => {
  loading.value = true

  try {
    const res = await api.get('/api/kaskecil')

    console.log('DATA API:', res.data)

    dataKas.value = Array.isArray(res.data) ? res.data : []

  } catch (err) {
    console.error('ERROR:', err)
    dataKas.value = []
  } finally {
    setTimeout(() => {
      loading.value = false
    }, 400)
  }
}

const formatTanggal = (tanggal) => {
  if (!tanggal) return '-'

  const date = new Date(tanggal)

  const bulan = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ]

  const day = date.getDate()
  const month = bulan[date.getMonth()]
  const year = String(date.getFullYear()).slice(-2)

  return `${day}-${month}-${year}`
}

const formatRupiah = (val) => {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0
  }).format(val || 0)
}

const canDibuat = computed(() => {
  return hasRole('admin keuangan')
})

const canDiperiksa = computed(() => {
  return hasRole('keuangan', 'supervisor')
})

const canDiketahui = computed(() => {
  return hasRole('kabag akunting')
})

const canDisetujui = computed(() => {
  return hasRole('direktur')
})

const totalMenungguApproval = computed(() => {
  return dataKas.value.filter(item =>
    !item.dibuat_by ||
    !item.diperiksa_by ||
    !item.diketahui_by ||
    !item.disetujui_by
  ).length
})

const totalSelesaiApproval = computed(() => {
  return dataKas.value.filter(item =>
    item.dibuat_by &&
    item.diperiksa_by &&
    item.diketahui_by &&
    item.disetujui_by
  ).length
})


const toggleDetail = async (item, index) => {

  // kalau klik baris yang sama → tutup
  if (openIndex.value === index) {
    openIndex.value = null
    detailKas.value = []
    return
  }
    currentItem.value = item   // 🔥 INI PENTING
  openIndex.value = index
  loadingDetail.value = true
  await nextTick()
  try {
    const res = await api.get('/api/kaskecild/detail', {
      params: {
        tgl_awal: item.Tanggal,
        tgl_akhir: item.Tanggal
      }
    })

    detailKas.value = res.data


    
      // 2. APPROVAL (INI PENTING)
    const resApp = await api.get('/api/kaskecild/approval', {
      params: {
        tgl_awal: item.Tanggal,
        tgl_akhir: item.Tanggal
      }
    })

    approval.value = resApp.data?.[0] || {}

  } catch (err) {
    console.error(err)
  }

  loadingDetail.value = false
}



const setDibuat = async (item) => {
   if (!canDibuat.value) {
    alert('Hanya Admin Keuangan yang boleh membuat approval.')
    return
  }
  try {
    await api.post('/api/kaskecild/approval/dibuat', {
      tgl_awal: item.Tanggal,
      tgl_akhir: item.Tanggal
    })

    approval.value.dibuat_by = userLogin.value
    const index = dataKas.value.findIndex(
      d => d.Tanggal === item.Tanggal
    )

    if (index !== -1) {
      dataKas.value[index].dibuat_by = userLogin.value
    }

  } catch (err) {
    console.error(err)
  }
}



const setDiperiksa = async (item) => {
    if (!canDiperiksa.value) {
    alert('Hanya Keuangan atau Supervisor yang boleh memeriksa.')
    return
  }
  try {
    await api.post('/api/kaskecild/approval/diperiksa', {
      tgl_awal: item.Tanggal,
      tgl_akhir: item.Tanggal
    })

    approval.value.diperiksa_by = userLogin.value
    const index = dataKas.value.findIndex(
      d => d.Tanggal === item.Tanggal
    )

    if (index !== -1) {
      dataKas.value[index].diperiksa_by = userLogin.value
    }

  } catch (err) {
    console.error(err)
  }
}



const setDiketahui = async (item) => {
    if (!canDiketahui.value) {
    alert('Hanya Kabag Akunting yang boleh mengetahui.')
    return
  }

  try {
    await api.post('/api/kaskecild/approval/diketahui', {
      tgl_awal: item.Tanggal,
      tgl_akhir: item.Tanggal
    })

    approval.value.diketahui_by = userLogin.value
    const index = dataKas.value.findIndex(
      d => d.Tanggal === item.Tanggal
    )

    if (index !== -1) {
      dataKas.value[index].diketahui_by = userLogin.value
    }

  } catch (err) {
    console.error(err)
  }
}

const setDisetujui = async (item) => {
    if (!canDisetujui.value) {
    alert('Hanya Direktur yang boleh menyetujui.')
    return
  }

  try {
    await api.post('/api/kaskecild/approval/disetujui', {
      tgl_awal: item.Tanggal,
      tgl_akhir: item.Tanggal
    })

    approval.value.disetujui_by = userLogin.value

        const index = dataKas.value.findIndex(
      d => d.Tanggal === item.Tanggal
    )

    if (index !== -1) {
      dataKas.value[index].disetujui_by = userLogin.value
    }
    
  } catch (err) {
    console.error(err)
  }
}

const openPdf = async (item) => {
    const tgl = formatTanggal(item.Tanggal)

  periode.value = `${tgl} s/d ${tgl}`

  showPdfModal.value = true

  // ambil data detail dulu
  const res = await api.get('/api/kaskecild/detail', {
    params: {
      tgl_awal: item.Tanggal,
      tgl_akhir: item.Tanggal
    }
  })

  detailKas.value = res.data
}

 const downloadPDF = async () => {
  await nextTick()

  const element = pdfRef.value

  const opt = {
    margin: 0.4,
    filename: 'kas-kecil-statement.pdf',
    image: { type: 'jpeg', quality: 1 },
    html2canvas: {
      scale: 2,
      useCORS: true
    },
    jsPDF: {
      unit: 'in',
      format: 'a4',
      orientation: 'portrait'
    }
  }

  html2pdf().set(opt).from(element).save()
}

onMounted( async() => {
  const savedUser = localStorage.getItem('user')

  if (savedUser) {
    const user = JSON.parse(savedUser)

    userLogin.value = user.username || user.name
    userRole.value = user.role
  }

  getData()

})
</script>
<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-100 via-white to-blue-50 p-4 md:p-6">
   <!-- LOADING OVERLAY -->
    <div
      v-if="loading"
      class="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/40 backdrop-blur-sm"
    >
      <div class="flex w-[280px] flex-col items-center rounded-3xl bg-white p-6 shadow-2xl">

        <div class="relative mb-4 flex h-20 w-20 items-center justify-center">
          <div class="absolute h-20 w-20 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"></div>

          <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
            <i class="fa fa-wallet text-xl"></i>
          </div>
        </div>

        <h3 class="text-base font-extrabold text-slate-800">
          Memuat Data Kas Kecil
        </h3>

        <p class="mt-1 text-center text-sm text-slate-500">
          Mohon tunggu, data sedang diambil dari server...
        </p>

        <div class="mt-4 flex items-center gap-1">
          <span class="h-2 w-2 animate-bounce rounded-full bg-blue-600"></span>
          <span class="h-2 w-2 animate-bounce rounded-full bg-blue-600 [animation-delay:0.15s]"></span>
          <span class="h-2 w-2 animate-bounce rounded-full bg-blue-600 [animation-delay:0.3s]"></span>
        </div>

      </div>
    </div>

  <!-- PAGE HEADER -->
    <div class="mb-6 overflow-hidden rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-xl shadow-slate-200/70 backdrop-blur">
      <div class="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

        <div class="flex items-center gap-4">
          <div class="relative">
            <div class="absolute inset-0 rounded-3xl bg-blue-400/20 blur-xl"></div>

            <div class="relative flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-700 to-indigo-700 text-white shadow-lg shadow-blue-200">
              <i class="fa fa-wallet text-xl"></i>
            </div>
          </div>

          <div>
            <div class="mb-1 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-black uppercase tracking-wide text-blue-700">
              <span class="h-2 w-2 rounded-full bg-green-500"></span>
              Monitoring Kas Kecil
            </div>

            <h3 class="text-2xl font-black tracking-tight text-slate-800 md:text-3xl">
              Data Kas Kecil
            </h3>

            <p class="mt-1 max-w-2xl text-sm font-medium leading-relaxed text-slate-500">
              Monitoring saldo, mutasi kas, approval bertahap, serta preview laporan PDF secara terstruktur.
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-2xl bg-slate-900 px-4 py-2 text-xs font-black text-white shadow-lg shadow-slate-200">
            {{ dataKas.length }} Data
          </span>

          <span class="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 shadow-sm">
            {{ new Date().toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'long',
              year: 'numeric'
            }) }}
          </span>
        </div>

      </div>
    </div>


      <!-- SUMMARY CARDS -->
      <div class="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">

        <!-- TOTAL PERIODE -->
        <div class="group rounded-[24px] border border-white bg-white/90 p-5 shadow-lg shadow-slate-200/60 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                Total Periode
              </p>

              <h4 class="mt-2 text-3xl font-black text-slate-800">
                {{ dataKas.length }}
              </h4>

              <p class="mt-1 text-xs font-semibold text-slate-400">
                Periode kas kecil tersedia
              </p>
            </div>

            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
              <i class="fa fa-calendar text-lg"></i>
            </div>
          </div>
        </div>

        <!-- MENUNGGU APPROVAL -->
        <div class="group rounded-[24px] border border-white bg-white/90 p-5 shadow-lg shadow-slate-200/60 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                Menunggu Approval
              </p>

              <h4 class="mt-2 text-3xl font-black text-amber-600">
                {{ totalMenungguApproval }}
              </h4>

              <p class="mt-1 text-xs font-semibold text-slate-400">
                Perlu proses validasi
              </p>
            </div>

            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
              <i class="fa fa-clock text-lg"></i>
            </div>
          </div>
        </div>

        <!-- SELESAI APPROVAL -->
        <div class="group rounded-[24px] border border-white bg-white/90 p-5 shadow-lg shadow-slate-200/60 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                Selesai Approval
              </p>

              <h4 class="mt-2 text-3xl font-black text-emerald-600">
                {{ totalSelesaiApproval }}
              </h4>

              <p class="mt-1 text-xs font-semibold text-slate-400">
                Validasi sudah lengkap
              </p>
            </div>

            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
              <i class="fa fa-check-circle text-lg"></i>
            </div>
          </div>
        </div>

      </div>

    <!-- MAIN CARD -->
 <div class="overflow-hidden rounded-[28px] border border-white bg-white/95 shadow-2xl shadow-slate-200/70 backdrop-blur">


    <!-- CARD HEADER -->
      <div class="border-b border-slate-100 bg-gradient-to-r from-white via-slate-50 to-blue-50/60 p-6">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

          <div>
            <h4 class="text-xl font-black tracking-tight text-slate-800">
              Daftar Kas Kecil
            </h4>

            <p class="mt-1 text-sm font-medium text-slate-500">
              Klik detail untuk melihat mutasi kas, saldo berjalan, status approval, dan laporan PDF.
            </p>
          </div>

          <div class="flex items-center gap-2 text-xs text-slate-500">
            <span class="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 font-black text-emerald-700">
              <span class="h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-300"></span>
              Sistem Aktif
            </span>
          </div>

        </div>
      </div>


      <!-- TABLE WRAPPER -->
   <div class="max-h-[72vh] overflow-auto bg-white">

        <table class="w-full min-w-[900px] text-sm">

          <thead class="sticky top-0 z-20 bg-slate-900 text-white shadow-lg">
            <tr>
             <th class="w-[70px] p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                  No
                </th>

                <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                  Tanggal
                </th>

                <th class="p-4 text-right text-[11px] font-black uppercase tracking-[0.18em]">
                  Saldo
                </th>

                <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                  Approval
                </th>

                <th class="p-4 text-center text-[11px] font-black uppercase tracking-[0.18em]">
                  Aksi
                </th>
            </tr>
          </thead>


          <tbody class="divide-y divide-slate-100">

            <template v-for="(item, i) in dataKas" :key="i">

              <!-- ROW UTAMA -->
            <tr
              class="transition-all duration-200 hover:bg-blue-50/50"
              :class="openIndex === i
                ? 'bg-blue-50 ring-1 ring-inset ring-blue-100'
                : i % 2 === 0
                  ? 'bg-white'
                  : 'bg-slate-50/40'"
            >
                            <!-- NO -->
                <td class="p-3">
                <span
                  class="inline-flex h-9 w-9 items-center justify-center rounded-2xl text-xs font-black ring-1"
                  :class="openIndex === i
                    ? 'bg-blue-700 text-white ring-blue-700'
                    : 'bg-slate-100 text-slate-600 ring-slate-200'"
                >
                  {{ i + 1 }}
                </span>
                </td>

                <!-- TANGGAL -->
                <td class="p-3">
                  <div class="flex items-center gap-3">
                    <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <i class="fa fa-calendar-alt"></i>
                    </div>

                    <div>
                      <div class="font-bold text-slate-700">
                        {{ formatTanggal(item.Tanggal) }}
                      </div>
                      <div class="text-xs text-slate-400">
                        Periode kas kecil
                      </div>
                    </div>
                  </div>
                </td>

                <!-- SALDO -->
                <td class="p-3 text-right">
                  <div class="font-extrabold text-blue-700">
                    {{ formatRupiah(item.jumlah) }}
                  </div>
                  <div class="mt-0.5 text-xs text-slate-400">
                    Saldo periode
                  </div>
                </td>

               
                <!-- APPROVAL -->
          <!-- APPROVAL -->
          <td class="p-4">
            <div class="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1">

              <!-- DIBUAT -->
              <div
                class="min-w-[145px] rounded-2xl border px-3 py-2"
                :class="item.dibuat_by
                  ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-50 text-slate-500'"
              >
                <div class="flex items-center gap-2">
                  <span
                    class="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs"
                    :class="item.dibuat_by ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-white'"
                  >
                    <i class="fa" :class="item.dibuat_by ? 'fa-check' : 'fa-clock'"></i>
                  </span>

                  <div class="min-w-0">
                    <p class="text-[10px] font-black uppercase tracking-wide opacity-70">
                      Dibuat
                    </p>
                    <p class="truncate text-[11px] font-bold">
                      {{ item.dibuat_by || 'Pending' }}
                    </p>
                  </div>
                </div>
              </div>

              <!-- DIPERIKSA -->
              <div
                class="min-w-[145px] rounded-2xl border px-3 py-2"
                :class="item.diperiksa_by
                  ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-50 text-slate-500'"
              >
                <div class="flex items-center gap-2">
                  <span
                    class="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs"
                    :class="item.diperiksa_by ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-white'"
                  >
                    <i class="fa" :class="item.diperiksa_by ? 'fa-check' : 'fa-clock'"></i>
                  </span>

                  <div class="min-w-0">
                    <p class="text-[10px] font-black uppercase tracking-wide opacity-70">
                      Diperiksa
                    </p>
                    <p class="truncate text-[11px] font-bold">
                      {{ item.diperiksa_by || 'Pending' }}
                    </p>
                  </div>
                </div>
              </div>

              <!-- DIKETAHUI -->
              <div
                class="min-w-[145px] rounded-2xl border px-3 py-2"
                :class="item.diketahui_by
                  ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-50 text-slate-500'"
              >
                <div class="flex items-center gap-2">
                  <span
                    class="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs"
                    :class="item.diketahui_by ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-white'"
                  >
                    <i class="fa" :class="item.diketahui_by ? 'fa-check' : 'fa-clock'"></i>
                  </span>

                  <div class="min-w-0">
                    <p class="text-[10px] font-black uppercase tracking-wide opacity-70">
                      Diketahui
                    </p>
                    <p class="truncate text-[11px] font-bold">
                      {{ item.diketahui_by || 'Pending' }}
                    </p>
                  </div>
                </div>
              </div>

              <!-- DISETUJUI -->
              <div
                class="min-w-[145px] rounded-2xl border px-3 py-2"
                :class="item.disetujui_by
                  ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-50 text-slate-500'"
              >
                <div class="flex items-center gap-2">
                  <span
                    class="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs"
                    :class="item.disetujui_by ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-white'"
                  >
                    <i class="fa" :class="item.disetujui_by ? 'fa-check' : 'fa-clock'"></i>
                  </span>

                  <div class="min-w-0">
                    <p class="text-[10px] font-black uppercase tracking-wide opacity-70">
                      Disetujui
                    </p>
                    <p class="truncate text-[11px] font-bold">
                      {{ item.disetujui_by || 'Pending' }}
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </td>



                <!-- AKSI -->
            <!-- AKSI -->
                <td class="p-4">
                  <div class="flex items-center justify-center gap-2">

                    <button
                      @click="toggleDetail(item, i)"
                      class="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5"
                      :class="openIndex === i
                        ? 'bg-slate-800 shadow-slate-200 hover:bg-slate-900'
                        : 'bg-gradient-to-r from-blue-700 to-indigo-700 shadow-blue-100 hover:shadow-blue-200'"
                    >
                      <i
                        class="fa"
                        :class="openIndex === i ? 'fa-chevron-up' : 'fa-eye'"
                      ></i>
                      {{ openIndex === i ? 'Tutup' : 'Detail' }}
                    </button>

                    <button
                      @click="openPdf(item)"
                      class="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs font-black text-red-600 ring-1 ring-red-100 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-50 hover:shadow-md"
                    >
                      <i class="fa fa-file-pdf"></i>
                      PDF
                    </button>

                  </div>
                </td>

              </tr>


              <!-- DETAIL ROW -->
              <tr v-if="openIndex === i">
              <td colspan="5" class="bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">

                  <div
                    v-if="loadingDetail"
                    class="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"
                  >
                    <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <i class="fa fa-spinner fa-spin text-lg"></i>
                    </div>

                    <p class="font-semibold text-slate-700">
                      Memuat detail kas...
                    </p>

                    <p class="mt-1 text-sm text-slate-400">
                      Data mutasi sedang diproses.
                    </p>
                  </div>


                 <div v-else class="overflow-hidden rounded-[24px] border border-white bg-white shadow-xl shadow-slate-200/70">

                    <!-- DETAIL HEADER -->
                  <div class="border-b border-slate-100 bg-gradient-to-r from-slate-900 to-blue-900 p-5 text-white">
                      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                        <div>
                       <h4 class="text-lg font-black text-white">
                            Detail Mutasi Kas
                          </h4>

                          <p class="mt-1 text-sm font-medium text-blue-100">
                            Periode: {{ formatTanggal(item.Tanggal) }}
                          </p>
                        </div>

                        <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">

                          <div class="rounded-xl border border-green-100 bg-green-50 px-4 py-3">
                            <p class="text-[11px] font-bold uppercase tracking-wide text-green-700">
                              Total Debit
                            </p>
                            <p class="mt-1 text-sm font-extrabold text-green-700">
                              {{ formatRupiah(totalDebit(detailKas)) }}
                            </p>
                          </div>

                          <div class="rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                            <p class="text-[11px] font-bold uppercase tracking-wide text-red-700">
                              Total Kredit
                            </p>
                            <p class="mt-1 text-sm font-extrabold text-red-700">
                                {{ formatRupiah(totalKredit(detailKas)) }}
                            </p>
                          </div>

                          <div class="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                            <p class="text-[11px] font-bold uppercase tracking-wide text-green-700">
                              Saldo Akhir
                            </p>
                            <p class="mt-1 text-sm font-extrabold text-green-700">
                              {{ formatRupiah(saldoAkhir(detailKas)) }}
                            </p>
                          </div>

                        </div>

                      </div>
                    </div>


                    <!-- DETAIL TABLE -->
                    <div class="overflow-auto">
                      <table class="w-full min-w-[850px] text-sm">

                        <thead class="bg-slate-100 text-slate-600">
                          <tr>
                            <th class="p-3 text-left text-xs font-bold uppercase tracking-wide">
                              Nama
                            </th>

                            <th class="p-3 text-left text-xs font-bold uppercase tracking-wide">
                              Keterangan
                            </th>

                            <th class="p-3 text-right text-xs font-bold uppercase tracking-wide">
                              Debit
                            </th>

                            <th class="p-3 text-right text-xs font-bold uppercase tracking-wide">
                              Kredit
                            </th>

                            <th class="p-3 text-right text-xs font-bold uppercase tracking-wide">
                              Saldo
                            </th>
                          </tr>
                        </thead>

                        <tbody class="divide-y divide-slate-100">

                       <tr
                          v-for="(d, idx) in detailKasWithSaldo"
                          :key="idx"
                        >

                            <td class="p-3">
                              <div class="font-bold text-slate-700">
                                {{ d.NAMA }}
                              </div>
                              <div class="text-xs text-slate-400">
                                Transaksi #{{ idx + 1 }}
                              </div>
                            </td>

                            <td class="max-w-[360px] p-3">
                              <div class="whitespace-pre-wrap break-words text-slate-600">
                                {{ d.KETERANGAN }}
                              </div>
                            </td>

                            <td class="p-3 text-right">
                              <span
                                v-if="Number(d.DEBIT) > 0"  
                                class="justify-endfont-bold text-green-700"
                              >
                                {{ formatRupiah(d.DEBIT) }}
                              </span>

                              <span v-else class="text-slate-300">
                                -
                              </span>
                            </td>

                            <td class="p-3 text-right">
                              <span
                                v-if="Number(d.KREDIT) > 0"
                                class="justify-end font-bold text-red-600"
                              >
                                {{ formatRupiah(d.KREDIT) }}
                              </span>

                              <span v-else class="text-slate-300">
                                -
                              </span>
                            </td>

                            <td class="p-3 text-right">
                              <span class="font-extrabold text-slate-800">
                              {{ formatRupiah(d.SALDO_HITUNG) }}
                              </span>
                            </td>

                          </tr>


                          <!-- TOTAL ROW -->
                          <tr class="bg-slate-900 text-white">
                            <td colspan="2" class="p-3 text-right font-extrabold">
                              TOTAL
                            </td>

                            <td class="p-3 text-right font-extrabold text-green-300">
                              {{ formatRupiah(totalDebit(detailKas)) }}
                            </td>

                            <td class="p-3 text-right font-extrabold text-red-300">
                              {{ formatRupiah(totalKredit(detailKas)) }}
                            </td>

                            <td class="p-3 text-right font-extrabold text-blue-200">
                              {{ formatRupiah(saldoAkhir(detailKas)) }}
                            </td>
                          </tr>

                        </tbody>

                      </table>
                    </div>



                    <!-- APPROVAL SECTION -->
<div class="border-t border-slate-200 bg-slate-50 p-5">

  <div class="mb-4 flex items-center justify-between">
    <div>
      <h5 class="font-extrabold text-slate-800">
        Approval Status
      </h5>

      <p class="mt-1 text-sm text-slate-500">
        Proses validasi kas kecil dilakukan secara bertahap sesuai role user.
      </p>
    </div>
  </div>

  <div class="grid grid-cols-1 gap-4 md:grid-cols-4">

    <!-- DIBUAT -->
    <div
      class="rounded-2xl border p-4 transition-all"
      :class="approval.dibuat_by
        ? 'border-green-200 bg-green-50'
        : 'border-slate-200 bg-white'"
    >
      <div class="flex items-start gap-3">

        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          :class="approval.dibuat_by
            ? 'bg-green-100 text-green-700'
            : 'bg-slate-100 text-slate-500'"
        >
          <i class="fa fa-user-check"></i>
        </div>

        <div class="min-w-0 flex-1">
          <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
            Dibuat Oleh
          </p>

          <p class="mt-1 text-sm font-extrabold text-slate-800">
            Admin Keuangan
          </p>

          <p class="mt-1 truncate text-xs font-semibold text-slate-500">
            {{ approval.dibuat_by || 'Pending' }}
          </p>

          <button
            v-if="canDibuat && !approval.dibuat_by"
            class="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-green-700"
            @click="setDibuat(item)"
          >
            <i class="fa fa-check"></i>
            Buat
          </button>

          <p
            v-else-if="!canDibuat && !approval.dibuat_by"
            class="mt-3 text-xs font-semibold text-slate-400"
          >
            Menunggu Admin Keuangan.
          </p>

          <p
            v-else
            class="mt-3 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-bold text-green-700"
          >
            <i class="fa fa-check-circle"></i>
            Selesai
          </p>
        </div>

      </div>
    </div>

    <!-- DIPERIKSA -->
    <div
      class="rounded-2xl border p-4 transition-all"
      :class="approval.diperiksa_by
        ? 'border-green-200 bg-green-50'
        : 'border-slate-200 bg-white'"
    >
      <div class="flex items-start gap-3">

        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          :class="approval.diperiksa_by
            ? 'bg-green-100 text-green-700'
            : 'bg-slate-100 text-slate-500'"
        >
          <i class="fa fa-search"></i>
        </div>

        <div class="min-w-0 flex-1">
          <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
            Diperiksa Oleh
          </p>

          <p class="mt-1 text-sm font-extrabold text-slate-800">
            Keuangan / Supervisor
          </p>

          <p class="mt-1 truncate text-xs font-semibold text-slate-500">
            {{ approval.diperiksa_by || 'Pending' }}
          </p>

          <button
            v-if="canDiperiksa && approval.dibuat_by && !approval.diperiksa_by"
            class="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-green-700"
            @click="setDiperiksa(item)"
          >
            <i class="fa fa-check"></i>
            Periksa
          </button>

          <p
            v-else-if="!approval.dibuat_by && !approval.diperiksa_by"
            class="mt-3 text-xs font-semibold text-amber-600"
          >
            Tunggu Admin Keuangan.
          </p>

          <p
            v-else-if="!canDiperiksa && !approval.diperiksa_by"
            class="mt-3 text-xs font-semibold text-slate-400"
          >
            Menunggu Keuangan / Supervisor.
          </p>

          <p
            v-else
            class="mt-3 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-bold text-green-700"
          >
            <i class="fa fa-check-circle"></i>
            Selesai
          </p>
        </div>

      </div>
    </div>

    <!-- DIKETAHUI -->
    <div
      class="rounded-2xl border p-4 transition-all"
      :class="approval.diketahui_by
        ? 'border-green-200 bg-green-50'
        : 'border-slate-200 bg-white'"
    >
      <div class="flex items-start gap-3">

        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          :class="approval.diketahui_by
            ? 'bg-green-100 text-green-700'
            : 'bg-slate-100 text-slate-500'"
        >
          <i class="fa fa-eye"></i>
        </div>

        <div class="min-w-0 flex-1">
          <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
            Diketahui Oleh
          </p>

          <p class="mt-1 text-sm font-extrabold text-slate-800">
            Kabag Akunting
          </p>

          <p class="mt-1 truncate text-xs font-semibold text-slate-500">
            {{ approval.diketahui_by || 'Pending' }}
          </p>

          <button
            v-if="canDiketahui && approval.dibuat_by && approval.diperiksa_by && !approval.diketahui_by"
            class="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-green-700"
            @click="setDiketahui(item)"
          >
            <i class="fa fa-check"></i>
            Ketahui
          </button>

          <p
            v-else-if="!approval.diperiksa_by && !approval.diketahui_by"
            class="mt-3 text-xs font-semibold text-amber-600"
          >
            Tunggu Keuangan / Supervisor.
          </p>

          <p
            v-else-if="!canDiketahui && !approval.diketahui_by"
            class="mt-3 text-xs font-semibold text-slate-400"
          >
            Menunggu Kabag Akunting.
          </p>

          <p
            v-else
            class="mt-3 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-bold text-green-700"
          >
            <i class="fa fa-check-circle"></i>
            Selesai
          </p>
        </div>

      </div>
    </div>

    <!-- DISETUJUI -->
    <div
      class="rounded-2xl border p-4 transition-all"
      :class="approval.disetujui_by
        ? 'border-green-200 bg-green-50'
        : 'border-slate-200 bg-white'"
    >
      <div class="flex items-start gap-3">

        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          :class="approval.disetujui_by
            ? 'bg-green-100 text-green-700'
            : 'bg-slate-100 text-slate-500'"
        >
          <i class="fa fa-stamp"></i>
        </div>

        <div class="min-w-0 flex-1">
          <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
            Disetujui Oleh
          </p>

          <p class="mt-1 text-sm font-extrabold text-slate-800">
            Direktur
          </p>

          <p class="mt-1 truncate text-xs font-semibold text-slate-500">
            {{ approval.disetujui_by || 'Pending' }}
          </p>

          <button
            v-if="canDisetujui && approval.dibuat_by && approval.diperiksa_by && approval.diketahui_by && !approval.disetujui_by"
            class="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-green-700"
            @click="setDisetujui(item)"
          >
            <i class="fa fa-check-double"></i>
            Setujui
          </button>

          <p
            v-else-if="!approval.diketahui_by && !approval.disetujui_by"
            class="mt-3 text-xs font-semibold text-amber-600"
          >
            Tunggu Kabag Akunting.
          </p>

          <p
            v-else-if="!canDisetujui && !approval.disetujui_by"
            class="mt-3 text-xs font-semibold text-slate-400"
          >
            Menunggu Direktur.
          </p>

          <p
            v-else
            class="mt-3 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-bold text-green-700"
          >
            <i class="fa fa-check-circle"></i>
            Selesai
          </p>
        </div>

      </div>
    </div>

  </div>
</div>

                  </div>

                </td>
              </tr>

            </template>


            <!-- EMPTY STATE -->
            <tr v-if="dataKas.length === 0">
              <td colspan="5" class="p-12 text-center">
                <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <i class="fa fa-inbox text-2xl"></i>
                </div>

                <p class="font-bold text-slate-700">
                  Belum ada data kas kecil
                </p>

                <p class="mt-1 text-sm text-slate-400">
                  Data akan tampil di sini setelah transaksi tersedia.
                </p>
              </td>
            </tr>

          </tbody>

        </table>

      </div>

    </div>


    <!-- MODAL PDF -->
    <transition name="modal-fade">
      <div
        v-if="showPdfModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      >

        <div class="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

          <!-- MODAL HEADER -->
          <div class="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white px-5 py-4">

            <div class="flex items-center gap-3">
              <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <i class="fa fa-file-pdf"></i>
              </div>

              <div>
                <h2 class="text-lg font-extrabold text-slate-800">
                  Preview PDF Kas Kecil
                </h2>
                <p class="text-sm text-slate-500">
                  Periksa laporan sebelum di-download.
                </p>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <button
                class="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
                @click="downloadPDF"
              >
                <i class="fa fa-download"></i>
                Download PDF
              </button>

              <button
                class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200"
                @click="showPdfModal = false"
              >
                <i class="fa fa-times"></i>
              </button>
            </div>

          </div>


          <!-- MODAL BODY -->
          <div class="overflow-auto bg-slate-100 p-5">

            <!-- PDF TEMPLATE -->
            <div
              ref="pdfRef"
              class="mx-auto min-h-[980px] max-w-[850px] bg-white p-8 text-xs text-black shadow-xl"
            >

              <!-- PDF HEADER -->
              <div class="mb-5 border-b-2 border-slate-800 pb-4">
                <div class="flex items-start justify-between gap-4">

                  <div>
                    <div class="text-lg font-extrabold tracking-wide">
                      PT ORIENTAL INDONESIA
                    </div>

                    <div class="mt-1 text-sm font-semibold text-slate-700">
                      KAS KECIL STATEMENT
                    </div>

                    <div class="mt-2 text-xs text-slate-500">
                      Periode: {{ periode }}
                    </div>
                  </div>

                  <div class="rounded border border-slate-300 px-3 py-2 text-right">
                    <div class="text-[10px] uppercase text-slate-500">
                      Currency
                    </div>
                    <div class="font-bold">
                      IDR
                    </div>
                  </div>

                </div>
              </div>


              <!-- PDF INFO -->
              <div class="mb-4 grid grid-cols-2 gap-3 text-xs">

                <div class="rounded border border-slate-300 p-3">
                  <div class="text-[10px] font-bold uppercase text-slate-500">
                    Account
                  </div>
                  <div class="mt-1 font-bold">
                    KAS KECIL
                  </div>
                </div>

                <div class="rounded border border-slate-300 p-3">
                  <div class="text-[10px] font-bold uppercase text-slate-500">
                    Printed On
                  </div>
                  <div class="mt-1 font-bold">
                    {{ new Date().toLocaleString('id-ID') }}
                  </div>
                </div>

              </div>


              <!-- PDF TABLE -->
              <table class="w-full border-collapse border border-slate-400 text-[11px]">

                <thead>
                  <tr class="bg-slate-100">
                    <th class="w-[90px] border border-slate-400 p-2 text-left">
                      Tanggal
                    </th>

                    <th class="border border-slate-400 p-2 text-left">
                      Keterangan
                    </th>

                    <th class="w-[100px] border border-slate-400 p-2 text-right">
                      Debit
                    </th>

                    <th class="w-[100px] border border-slate-400 p-2 text-right">
                      Kredit
                    </th>

                    <th class="w-[100px] border border-slate-400 p-2 text-right">
                      Saldo
                    </th>
                  </tr>
                </thead>

                <tbody>
                  <tr
                  v-for="(item, i) in detailKasWithSaldo"
                    :key="i"
                    class="border-b"
                  >

                    <td class="border border-slate-400 p-2 align-top">
                      {{ formatTanggal(item.TANGGAL) }}
                    </td>

                    <td class="border border-slate-400 p-2 align-top whitespace-pre-wrap break-words">
                      {{ item.KETERANGAN }}
                    </td>

                    <td class="border border-slate-400 p-2 text-right align-top">
                      {{ formatRupiah(item.DEBIT) }}
                    </td>

                    <td class="border border-slate-400 p-2 text-right align-top">
                      {{ formatRupiah(item.KREDIT) }}
                    </td>

                    <td class="border border-slate-400 p-2 text-right font-bold align-top">
                  {{ formatRupiah(item.SALDO_HITUNG) }}
                    </td>

                  </tr>
                </tbody>

              </table>


              <!-- PDF TOTAL -->
              <div class="mt-5 flex justify-end">

                <div class="w-[320px] rounded border border-slate-300 text-xs">

                  <div class="flex justify-between border-b border-slate-300 px-3 py-2">
                    <span class="font-semibold">Total Debit</span>
                    <span>{{ formatRupiah(totalDebit(detailKas)) }}</span>
                  </div>

                  <div class="flex justify-between border-b border-slate-300 px-3 py-2">
                    <span class="font-semibold">Total Kredit</span>
                    <span>{{ formatRupiah(totalKredit(detailKas)) }}</span>
                  </div>

                  <div class="flex justify-between bg-slate-100 px-3 py-2 font-extrabold">
                    <span>Saldo Akhir</span>
                    <span>{{ formatRupiah(saldoAkhir(detailKas)) }}</span>
                  </div>

                </div>

              </div>


              <!-- PDF FOOTER -->
              <div class="mt-10 border-t border-slate-300 pt-3 text-[11px] text-slate-500">
                Dokumen ini dicetak melalui sistem Kas Kecil PT Oriental Indonesia.
              </div>

            </div>

          </div>

        </div>

      </div>
    </transition>

  </div>
</template>