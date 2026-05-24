<script setup>
import { ref, onMounted,computed  } from 'vue'
import api from '@/services/api'

const dataKas = ref([])
const loading = ref(false)

const userLogin = ref(null)
const userRole = ref(null)
const approvalLoading = ref(null)

const normalizeRole = (role) => {
  return String(role || '').trim().toLowerCase()
}

const hasRole = (...roles) => {
  return roles.map(normalizeRole).includes(normalizeRole(userRole.value))
}

const canApprove = (step) => {
  if (step === 'dibuat') {
    return hasRole('admin keuangan')
  }

  if (step === 'diperiksa') {
    return hasRole('keuangan', 'supervisor')
  }

  if (step === 'diketahui') {
    return hasRole('kabag akunting')
  }

  if (step === 'disetujui') {
    return hasRole('direktur')
  }

  return false
}

const getApprovalSteps = (item) => {
  const diperiksaby = String(item.diperiksa_by || '').trim()

  return [
    {
      step: 'diperiksa',
      label: 'Pengajuan',
      role: 'Keuangan',
      field: 'diperiksa_by',
      value: diperiksaby,

      // Jika belum approve, bisa approve
      enabled: !diperiksaby && canApprove('diperiksa'),

      // Jika sudah approve, bisa batalkan
      cancelable: !!diperiksaby && canApprove('diperiksa')
    }
  ]
}

const setApproval = async (item, approval) => {
  if (!approval.enabled) return

  const loadingKey = `${item.NoBukti}-${item.NoBuktiD}-${approval.step}`
  approvalLoading.value = loadingKey

  try {
    const res = await api.post(`/api/pengajuan/approval/${approval.step}`, {
      NoBukti: item.NoBukti,
      NoBuktiD: item.NoBuktiD
    })

    item[approval.field] = res.data?.data?.value || userLogin.value

  } catch (err) {
    console.error('Approval gagal:', err)
    alert(err.response?.data?.message || 'Approval gagal diproses')
  } finally {
    approvalLoading.value = null
  }
}

const cancelPengajuan = async (item, approval) => {
  if (!approval.cancelable) return

  const yakin = confirm(
    `Batalkan pengajuan untuk No Bukti ${item.NoBukti}?`
  )

  if (!yakin) return

  const loadingKey = `${item.NoBukti}-${item.NoBuktiD}-${approval.step}`
  approvalLoading.value = loadingKey

  try {
    await api.post(`/api/pengajuan/approval/${approval.step}/batal`, {
      NoBukti: item.NoBukti,
      NoBuktiD: item.NoBuktiD
    })

    // kosongkan field diketahui_by di tabel
    item[approval.field] = ''

    // update data utama
    dataKas.value = dataKas.value.map(row => {
      if (
        row.NoBukti === item.NoBukti &&
        row.NoBuktiD === item.NoBuktiD
      ) {
        return {
          ...row,
          [approval.field]: ''
        }
      }

      return row
    })

    await getData()

  } catch (err) {
    console.error('Batal pengajuan gagal:', err)
    alert(err.response?.data?.message || 'Batal pengajuan gagal diproses')
  } finally {
    approvalLoading.value = null
  }
}

const handlePengajuanAction = async (item, approval) => {
  if (approval.cancelable) {
    await cancelPengajuan(item, approval)
    return
  }

  await setApproval(item, approval)
}

const isApprovalLoading = (item, approval) => {
  return approvalLoading.value === `${item.NoBukti}-${item.NoBuktiD}-${approval.step}`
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
  }).format(Number(val) || 0)
}

const badgeApproval = (val) => {
  return val
    ? 'border-green-200 bg-green-50 text-green-700'
    : 'border-slate-200 bg-slate-50 text-slate-500'
}

const iconApproval = (val) => {
  return val
    ? 'bg-green-600 text-white'
    : 'bg-slate-300 text-white'
}



// ambil data
const getData = async () => {
  loading.value = true

  try {
    const res = await api.get('/api/pengajuan')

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
 
const showPelunasanModal = ref(false)
const showPengeluaranModal = ref(false)

const detailLoading = ref(false)

const selectedPelunasan = ref(null)
const selectedPengeluaran = ref(null)

const detailPelunasan = ref([])
const detailPengeluaran = ref([])

const totalPelunasan = computed(() => {
  return detailPelunasan.value.reduce((sum, item) => {
    return sum + (Number(item.Jumlah ?? item.jumlah) || 0)
  }, 0)
})

const totalPengeluaran = computed(() => {
  return detailPengeluaran.value.reduce((sum, item) => {
    return sum + (Number(item.Jumlah ?? item.jumlah) || 0)
  }, 0)
})

 

const openDetail = async (item) => {
  const noBukti = String(item.NoBukti || '').toUpperCase()

  if (noBukti.startsWith('KKB')) {
    await openPelunasanModal(item)
    return
  }

  if (noBukti.startsWith('KKL')) {
    await openPengeluaranModal(item)
    return
  }

  alert('Jenis No Bukti tidak dikenali. Harus diawali KKB atau KKL.')
}

const openPelunasanModal = async (item) => {
  selectedPelunasan.value = item
  detailPelunasan.value = []
  showPelunasanModal.value = true
  detailLoading.value = true

  try {
    const res = await api.get('/api/pengajuan/detail-pelunasan', {
      params: {
        NoBukti: item.NoBukti
      }
    })

    detailPelunasan.value = Array.isArray(res.data?.data)
      ? res.data.data
      : Array.isArray(res.data)
        ? res.data
        : []

  } catch (err) {
    console.error('Gagal ambil detail pelunasan:', err)
    alert(err.response?.data?.message || 'Gagal mengambil detail pelunasan hutang')
  } finally {
    detailLoading.value = false
  }
}

const openPengeluaranModal = async (item) => {
  selectedPengeluaran.value = item
  detailPengeluaran.value = []
  showPengeluaranModal.value = true
  detailLoading.value = true

  try {
    const res = await api.get('/api/pengajuan/detail-pengeluaran', {
      params: {
        NoBukti: item.NoBukti
      }
    })

    detailPengeluaran.value = Array.isArray(res.data?.data)
      ? res.data.data
      : Array.isArray(res.data)
        ? res.data
        : []

  } catch (err) {
    console.error('Gagal ambil detail pengeluaran:', err)
    alert(err.response?.data?.message || 'Gagal mengambil detail pengeluaran kas')
  } finally {
    detailLoading.value = false
  }
}

const closePelunasanModal = () => {
  showPelunasanModal.value = false
  selectedPelunasan.value = null
  detailPelunasan.value = []
}

const closePengeluaranModal = () => {
  showPengeluaranModal.value = false
  selectedPengeluaran.value = null
  detailPengeluaran.value = []
}


const modalApprovalLoading = ref(null)

const getModalApprovalSteps = (item) => {
  if (!item) return []

  return [

    {
      step: 'diperiksa',
      label: 'Pengajuan',
      role: 'Keuangan',
      field: 'diperiksa_by',
      value: item.diperiksa_by,
      enabled: item.diperiksa_by && canApprove('diperiksa')
    }

  ]
}

const isModalApprovalLoading = (item, approval) => {
  return modalApprovalLoading.value === `${item?.NoBukti}-${approval.step}`
}

const setApprovalByNoBukti = async (item, approval) => {
  if (!item || !approval.enabled) return

  const loadingKey = `${item.NoBukti}-${approval.step}`
  modalApprovalLoading.value = loadingKey

  try {
    const res = await api.post(`/api/pengajuan/approval-nobukti/${approval.step}`, {
      NoBukti: item.NoBukti
    })

    const approvedBy = res.data?.data?.value || userLogin.value

    // update data di modal
    item[approval.field] = approvedBy

    // update semua detail row dalam modal yang NoBukti-nya sama
    detailPelunasan.value = detailPelunasan.value.map(row => {
      if (row.NoBukti === item.NoBukti) {
        return {
          ...row,
          [approval.field]: approvedBy
        }
      }

      return row
    })

    detailPengeluaran.value = detailPengeluaran.value.map(row => {
      if (row.NoBukti === item.NoBukti) {
        return {
          ...row,
          [approval.field]: approvedBy
        }
      }

      return row
    })

    // update row utama di tabel
    const index = dataKas.value.findIndex(row => row.NoBukti === item.NoBukti)

    if (index !== -1) {
      dataKas.value[index][approval.field] = approvedBy
    }

    await getData()

  } catch (err) {
    console.error('Approval modal gagal:', err)
    alert(err.response?.data?.message || 'Approval gagal diproses')
  } finally {
    modalApprovalLoading.value = null
  }
}


const filterNoBukti = ref('')
const filterSupplier = ref('')
const filterKategori = ref('')
const filterStatusPengajuan = ref('')

const isSudahDiajukan = (item) => {
  return String(item.diperiksa_by || '').trim() !== ''
}

const kategoriOptions = [
  'Transfer dana',
  'Pembayaran tagihan',
  'Multi Transaksi'
]

const getSupplierText = (item) => {
  return String(
    item.Supplier ||
    item.NamaSupplier ||
    item.nama_supplier ||
    item.Nama_Supplier ||
    item.kode_Suplier ||
    item.KodeSupplier ||
    item.Kode_Suplier ||
    ''
  )
}

const supplierOptions = computed(() => {
  const list = dataKas.value
    .map(item => getSupplierText(item))
    .filter(val => val && val.trim() !== '')

  return [...new Set(list)].sort()
})

const filteredDataKas = computed(() => {
  return dataKas.value.filter(item => {
    const noBukti = String(item.NoBukti || '').toLowerCase()
    const supplier = getSupplierText(item).toLowerCase()
    const kategori = String(item.kategori || '').toLowerCase()

    const keywordNoBukti = filterNoBukti.value.toLowerCase().trim()
    const keywordSupplier = filterSupplier.value.toLowerCase().trim()
    const keywordKategori = filterKategori.value.toLowerCase().trim()

    const sudahDiajukan = isSudahDiajukan(item)

    const matchNoBukti = !keywordNoBukti || noBukti.includes(keywordNoBukti)
    const matchSupplier = !keywordSupplier || supplier.includes(keywordSupplier)
    const matchKategori = !keywordKategori || kategori.includes(keywordKategori)

    const matchStatus =
      filterStatusPengajuan.value === '' ||
      (filterStatusPengajuan.value === 'sudah' && sudahDiajukan) ||
      (filterStatusPengajuan.value === 'belum' && !sudahDiajukan)

    return matchNoBukti && matchSupplier && matchKategori && matchStatus
  })
})

const dataSudahDiajukan = computed(() => {
  return filteredDataKas.value.filter(item => isSudahDiajukan(item))
})

const totalPengajuanSudahDiajukan = computed(() => {
  return dataSudahDiajukan.value.length
})

const totalNominalSudahDiajukan = computed(() => {
  return dataSudahDiajukan.value.reduce((sum, item) => {
    return sum + (Number(item.Jumlah) || 0)
  }, 0)
})

const totalSemuaNominal = computed(() => {
  return filteredDataKas.value.reduce((sum, item) => {
    return sum + (Number(item.Jumlah) || 0)
  }, 0)
})

const resetFilter = () => {
  filterNoBukti.value = ''
  filterSupplier.value = ''
  filterKategori.value = ''
  filterStatusPengajuan.value = ''
}

const statusPengajuanText = (item) => {
  return isSudahDiajukan(item) ? 'Sudah Diajukan' : 'Belum Diajukan'
}

const statusPengajuanClass = (item) => {
  return isSudahDiajukan(item)
    ? 'border-green-200 bg-green-50 text-green-700'
    : 'border-amber-200 bg-amber-50 text-amber-700'
}

onMounted(() => {
  const savedUser = localStorage.getItem('user')

  if (savedUser) {
    const user = JSON.parse(savedUser)

    userLogin.value = user.username || user.name
    userRole.value = user.role
  }

  console.log('USER LOGIN:', userLogin.value)
  console.log('USER ROLE:', userRole.value)

  getData()
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50 p-4 md:p-6">

    <!-- LOADING OVERLAY -->
    <div
      v-if="loading"
      class="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/50 backdrop-blur-sm"
    >
      <div class="w-[320px] rounded-[2rem] border border-white/80 bg-white p-7 text-center shadow-2xl">
        <div class="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center">
          <div class="absolute h-20 w-20 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"></div>

          <div class="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg">
            <i class="fa fa-file-signature text-xl"></i>
          </div>
        </div>

        <h3 class="text-base font-black text-slate-800">
          Memuat Data Pengajuan
        </h3>

        <p class="mt-1 text-sm text-slate-500">
          Mohon tunggu, data sedang diambil dari server.
        </p>
      </div>
    </div>

    <!-- PAGE HEADER -->
    <div class="mb-6 overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-xl shadow-blue-100/50 backdrop-blur">
      <div class="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

        <div class="flex items-center gap-4">
          <div class="relative">
            <div class="absolute inset-0 rounded-3xl bg-blue-400/30 blur-xl"></div>

            <div class="relative flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200">
              <i class="fa fa-file-invoice-dollar text-2xl"></i>
            </div>
          </div>

          <div>
            <div class="mb-1 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-black uppercase tracking-wide text-blue-700">
              <span class="h-2 w-2 rounded-full bg-green-500"></span>
              Modul Pengajuan Aktif
            </div>

            <h3 class="text-2xl font-black tracking-tight text-slate-800 md:text-3xl">
              Data Pengajuan Bank Keluar
            </h3>

            <p class="mt-1 max-w-2xl text-sm font-medium leading-6 text-slate-500">
              Monitoring pengajuan transaksi berdasarkan no bukti, supplier, kategori, nominal, dan status pengajuan.
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-2xl border border-blue-100 bg-blue-600 px-4 py-2 text-xs font-black text-white shadow-lg shadow-blue-100">
            {{ filteredDataKas.length }} Data Tampil
          </span>

          <span class="rounded-2xl border border-white bg-white px-4 py-2 text-xs font-bold text-slate-600 shadow-sm">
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
    <div class="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">

      <!-- TOTAL PENGAJUAN -->
      <div class="group overflow-hidden rounded-[2rem] border border-white/80 bg-white p-6 shadow-xl shadow-slate-200/60 transition hover:-translate-y-0.5 hover:shadow-2xl">
        <div class="flex items-center justify-between gap-4">
          <div>
            <p class="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
              Total Pengajuan
            </p>

            <h4 class="mt-2 text-3xl font-black tracking-tight text-slate-800">
              {{ totalPengajuanSudahDiajukan }}
            </h4>

            <p class="mt-1 text-sm font-semibold text-slate-500">
              Data yang sudah diajukan
            </p>
          </div>

          <div class="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-100 transition group-hover:scale-105">
            <i class="fa fa-file-circle-check text-2xl"></i>
          </div>
        </div>
      </div>

      <!-- TOTAL NOMINAL -->
      <div class="group overflow-hidden rounded-[2rem] border border-white/80 bg-white p-6 shadow-xl shadow-slate-200/60 transition hover:-translate-y-0.5 hover:shadow-2xl">
        <div class="flex items-center justify-between gap-4">
          <div>
            <p class="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
              Total Nominal
            </p>

            <h4 class="mt-2 text-3xl font-black tracking-tight text-green-600">
              {{ formatRupiah(totalNominalSudahDiajukan) }}
            </h4>

            <p class="mt-1 text-sm font-semibold text-slate-500">
              Nominal yang sudah diajukan
            </p>
          </div>

          <div class="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-100 transition group-hover:scale-105">
            <i class="fa fa-money-bill-wave text-2xl"></i>
          </div>
        </div>
      </div>

    </div>

    <!-- MAIN CARD -->
    <div class="overflow-hidden rounded-[2rem] border border-white/80 bg-white/95 shadow-2xl shadow-slate-200/70 backdrop-blur">

      <!-- CARD HEADER -->
      <div class="border-b border-slate-100 bg-gradient-to-r from-white via-blue-50/70 to-indigo-50/70 p-6">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <h4 class="text-xl font-black tracking-tight text-slate-800">
              Daftar Pengajuan Transaksi
            </h4>

            <p class="mt-1 text-sm font-medium text-slate-500">
              Gunakan filter untuk mencari pengajuan berdasarkan status, kategori, no bukti, atau supplier.
            </p>
          </div>

          <div class="inline-flex w-fit items-center gap-2 rounded-full border border-green-100 bg-green-50 px-4 py-2 text-xs font-black text-green-700">
            <span class="h-2 w-2 rounded-full bg-green-500"></span>
            Sistem Online
          </div>

        </div>
      </div>

      <!-- FILTER -->
      <div class="border-b border-slate-100 bg-white p-6">
        <div class="rounded-[1.7rem] border border-slate-100 bg-gradient-to-br from-slate-50 to-white p-5 shadow-sm">

          <div class="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h5 class="text-sm font-black uppercase tracking-[0.16em] text-slate-500">
                Filter Pengajuan
              </h5>

              <p class="mt-1 text-sm text-slate-400">
                Pilih status atau gunakan pencarian untuk mempercepat pengecekan data.
              </p>
            </div>

            <button
              type="button"
              @click="resetFilter"
              class="inline-flex w-fit items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-black text-white shadow-lg shadow-slate-200 transition hover:-translate-y-0.5 hover:bg-slate-800"
            >
              <i class="fa fa-rotate-left"></i>
              Reset Filter
            </button>
          </div>

          <!-- STATUS FILTER -->
          <div class="mb-5">
            <label class="mb-3 block text-xs font-black uppercase tracking-[0.18em] text-slate-400">
              Status Pengajuan
            </label>

            <div class="flex flex-wrap gap-2 rounded-[1.3rem] border border-slate-100 bg-white p-2 shadow-inner">
              <label
                class="cursor-pointer rounded-2xl px-4 py-2.5 text-xs font-black transition-all"
                :class="filterStatusPengajuan === ''
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-100'
                  : 'bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-700'"
              >
                <input v-model="filterStatusPengajuan" type="radio" value="" class="hidden" />
                Semua
              </label>

              <label
                class="cursor-pointer rounded-2xl px-4 py-2.5 text-xs font-black transition-all"
                :class="filterStatusPengajuan === 'belum'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-orange-100'
                  : 'bg-slate-50 text-slate-600 hover:bg-orange-50 hover:text-orange-700'"
              >
                <input v-model="filterStatusPengajuan" type="radio" value="belum" class="hidden" />
                Belum Diajukan
              </label>

              <label
                class="cursor-pointer rounded-2xl px-4 py-2.5 text-xs font-black transition-all"
                :class="filterStatusPengajuan === 'sudah'
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-100'
                  : 'bg-slate-50 text-slate-600 hover:bg-green-50 hover:text-green-700'"
              >
                <input v-model="filterStatusPengajuan" type="radio" value="sudah" class="hidden" />
                Sudah Diajukan
              </label>
            </div>
          </div>

          <!-- SEARCH FILTER -->
          <div class="grid grid-cols-1 gap-4 md:grid-cols-3">

            <!-- KATEGORI -->
          <!-- KATEGORI -->
          <div>
            <label class="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-400">
              Kategori
            </label>

            <div class="relative">
              <i class="fa fa-tags absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>

              <select
                v-model="filterKategori"
                class="w-full appearance-none rounded-2xl border border-slate-100 bg-white py-3.5 pl-11 pr-10 text-sm font-bold text-slate-700 shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
              >
                <option value="">Semua Kategori</option>

                <option
                  v-for="kategori in kategoriOptions"
                  :key="kategori"
                  :value="kategori"
                >
                  {{ kategori }}
                </option>
              </select>

              <i class="fa fa-chevron-down pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400"></i>
            </div>
          </div>
            <!-- NO BUKTI -->
            <div>
              <label class="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                No Bukti
              </label>

              <div class="relative">
                <i class="fa fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>

                <input
                  v-model="filterNoBukti"
                  type="text"
                  placeholder="Cari No Bukti..."
                  class="w-full rounded-2xl border border-slate-100 bg-white py-3.5 pl-11 pr-4 text-sm font-bold text-slate-700 shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            <!-- SUPPLIER -->
            <div>
              <label class="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                Supplier
              </label>

              <select
                v-model="filterSupplier"
                class="w-full rounded-2xl border border-slate-100 bg-white px-4 py-3.5 text-sm font-bold text-slate-700 shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
              >
                <option value="">Semua Supplier</option>

                <option
                  v-for="supplier in supplierOptions"
                  :key="supplier"
                  :value="supplier"
                >
                  {{ supplier }}
                </option>
              </select>
            </div>

          </div>
        </div>
      </div>

      <!-- TABLE WRAPPER -->
      <div class="max-h-[72vh] overflow-auto bg-white">

        <table class="w-full min-w-[1320px] text-sm">

          <thead class="sticky top-0 z-20 bg-slate-900 text-white shadow-lg">
            <tr>
              <th class="w-[70px] p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                No
              </th>

              <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                No Bukti
              </th>

              <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                Tanggal
              </th>

              <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                Kepada
              </th>

              <th class="p-4 text-right text-[11px] font-black uppercase tracking-[0.18em]">
                Jumlah
              </th>

              <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                Keterangan
              </th>

              <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                Status
              </th>

              <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                Pengajuan
              </th>

              <th class="p-4 text-center text-[11px] font-black uppercase tracking-[0.18em]">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100">

            <tr
              v-for="(item, i) in filteredDataKas"
              :key="`${item.NoBukti}-${item.NoBuktiD}-${i}`"
              class="transition-all duration-200 hover:-translate-y-[1px] hover:bg-blue-50/50 hover:shadow-sm"
              :class="i % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'"
            >

              <!-- NO -->
              <td class="p-4">
                <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-xs font-black text-blue-700 ring-1 ring-blue-100">
                  {{ i + 1 }}
                </span>
              </td>

              <!-- NO BUKTI -->
              <td class="p-4">
                <div class="font-black text-slate-800">
                  {{ item.NoBukti || '-' }}
                </div>

                <div class="mt-1 text-xs font-semibold text-slate-400">
                  {{ item.kategori || 'Tanpa kategori' }}
                </div>
              </td>

              <!-- TANGGAL -->
              <td class="p-4">
                <span class="inline-flex rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                  {{ formatTanggal(item.Tanggal) }}
                </span>
              </td>

              <!-- KEPADA -->
              <td class="p-4">
                <div class="font-bold text-slate-700">
                  {{ item.NamaSupplier || '-' }}
                </div>
              </td>

              <!-- JUMLAH -->
              <td class="p-4 text-right">
                <div
                  class="text-base font-black"
                  :class="isSudahDiajukan(item) ? 'text-green-600' : 'text-blue-700'"
                >
                  {{ formatRupiah(item.Jumlah) }}
                </div>

                <div
                  v-if="isSudahDiajukan(item)"
                  class="mt-1 text-[11px] font-bold text-green-600"
                >
                  Sudah diajukan
                </div>
              </td>

              <!-- KETERANGAN -->
              <td class="p-4">
                <div class="max-w-[260px] truncate font-medium text-slate-600">
                  {{ item.Keterangan || '-' }}
                </div>
              </td>

              <!-- STATUS -->
              <td class="p-4">
                <span
                  class="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-black"
                  :class="statusPengajuanClass(item)"
                >
                  <span
                    class="h-2 w-2 rounded-full"
                    :class="isSudahDiajukan(item) ? 'bg-green-500' : 'bg-amber-500'"
                  ></span>
                  {{ statusPengajuanText(item) }}
                </span>
              </td>

              <!-- PENGAJUAN -->
              <td class="p-4">
                <div class="flex flex-wrap items-center gap-2">

                  <button
                    v-for="approval in getApprovalSteps(item)"
                    :key="approval.step"
                    type="button"
                    :disabled="(!approval.enabled && !approval.cancelable) || isApprovalLoading(item, approval)"
                    @click="handlePengajuanAction(item, approval)"
                    class="group inline-flex min-w-[195px] items-center gap-2 rounded-2xl border px-3 py-2 text-left shadow-sm transition-all duration-200"
                    :class="[
                      approval.cancelable
                        ? 'border-orange-200 bg-orange-50 text-orange-700 hover:-translate-y-0.5 hover:bg-orange-100 hover:shadow-md'
                        : approval.value
                          ? 'border-green-200 bg-green-50 text-green-700'
                          : approval.enabled
                            ? 'border-blue-200 bg-blue-50 text-blue-700 hover:-translate-y-0.5 hover:bg-blue-100 hover:shadow-md'
                            : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-500'
                    ]"
                  >

                    <span
                      class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition"
                      :class="[
                        approval.cancelable
                          ? 'bg-orange-500 text-white group-hover:scale-105'
                          : approval.value
                            ? 'bg-green-600 text-white'
                            : approval.enabled
                              ? 'bg-blue-600 text-white group-hover:scale-105'
                              : 'bg-slate-300 text-white'
                      ]"
                    >
                      <i
                        v-if="isApprovalLoading(item, approval)"
                        class="fa fa-spinner fa-spin text-xs"
                      ></i>

                      <i
                        v-else
                        class="fa text-xs"
                        :class="[
                          approval.cancelable
                            ? 'fa-rotate-left'
                            : approval.value
                              ? 'fa-check'
                              : 'fa-clock'
                        ]"
                      ></i>
                    </span>

                    <span class="min-w-0 leading-tight">
                      <span class="block truncate text-[10px] font-black uppercase tracking-wide opacity-70">
                        {{ approval.label }}
                      </span>

                      <span class="block truncate text-xs font-black">
                        {{ approval.role }}
                      </span>

                      <span class="block truncate text-[11px] font-semibold opacity-80">
                        {{
                          approval.cancelable
                            ? 'Batalkan Pengajuan'
                            : approval.value
                              ? approval.value
                              : approval.enabled
                                ? 'Klik untuk approve'
                                : 'Pending'
                        }}
                      </span>
                    </span>

                  </button>

                </div>
              </td>

              <!-- AKSI -->
              <td class="p-4 text-center">
                <button
                  @click="openDetail(item)"
                  class="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-black text-white shadow-lg shadow-blue-100 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-blue-200"
                >
                  <i class="fa fa-eye"></i>
                  Detail
                </button>
              </td>

            </tr>

            <!-- EMPTY STATE -->
            <tr v-if="filteredDataKas.length === 0 && !loading">
              <td colspan="9" class="p-14 text-center">
                <div class="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-[2rem] bg-gradient-to-br from-slate-100 to-blue-50 text-slate-400 shadow-inner">
                  <i class="fa fa-inbox text-3xl"></i>
                </div>

                <p class="text-lg font-black text-slate-700">
                  Data pengajuan tidak ditemukan
                </p>

                <p class="mt-1 text-sm font-medium text-slate-400">
                  Coba ubah filter status, kategori, no bukti, atau supplier.
                </p>
              </td>
            </tr>

          </tbody>

        </table>

      </div>

    </div>
    <!-- MODAL DETAIL PELUNASAN HUTANG -->
<transition name="modal-fade">
  <div
    v-if="showPelunasanModal"
    class="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
  >
    <div class="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">

      <!-- HEADER -->
      <div class="border-b border-slate-200 bg-gradient-to-r from-blue-50 to-white px-6 py-5">
        <div class="flex items-center justify-between gap-4">

          <div class="flex items-start gap-4">
            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
              <i class="fa fa-file-invoice-dollar text-lg"></i>
            </div>

            <div>
              <h3 class="text-xl font-extrabold text-slate-800">
                Detail Pelunasan Hutang
              </h3>

              <p class="mt-1 text-sm text-slate-500">
                No Bukti:
                <span class="font-bold text-slate-700">
                  {{ selectedPelunasan?.NoBukti || '-' }}
                </span>
              </p>
            </div>
          </div>

          <button
            @click="closePelunasanModal"
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200"
          >
            <i class="fa fa-times"></i>
          </button>

        </div>
      </div>

      <!-- BODY -->
      <div class="overflow-auto bg-slate-50 p-6">

        <div
          v-if="detailLoading"
          class="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm"
        >
          <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <i class="fa fa-spinner fa-spin text-2xl"></i>
          </div>

          <p class="font-extrabold text-slate-700">
            Memuat detail pelunasan hutang...
          </p>
        </div>

        <div v-else class="space-y-6">

          <!-- SUMMARY -->
          <div class="grid grid-cols-1 gap-4 md:grid-cols-4">

            <div class="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                No Bukti
              </p>
              <h4 class="mt-1 text-sm font-extrabold text-slate-800">
                {{ selectedPelunasan?.NoBukti || '-' }}
              </h4>
            </div>

            <div class="rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                Tanggal
              </p>
              <h4 class="mt-1 text-sm font-extrabold text-slate-800">
                {{ formatTanggal(selectedPelunasan?.Tanggal) }}
              </h4>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                No Rekening
              </p>
              <h4 class="mt-1 text-sm font-extrabold text-slate-800">
                {{ selectedPelunasan?.NoRekening || '-' }}
              </h4>
            </div>

            <div class="rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                Total Pelunasan
              </p>
              <h4 class="mt-1 text-lg font-extrabold text-green-700">
                {{ formatRupiah(totalPelunasan) }}
              </h4>
            </div>

          </div>

          <!-- APPROVAL -->

             <!-- APPROVAL PELUNASAN HUTANG -->
                <div class="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div class="mb-4 flex items-center justify-between">
                    <div>
                      <h4 class="text-lg font-extrabold text-slate-800">
                        Approval Pelunasan Hutang
                      </h4>

                      <p class="mt-1 text-sm text-slate-500">
                        Approval di modal ini akan mengupdate berdasarkan No Bukti.
                      </p>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 gap-4 md:grid-cols-4">
                    <button
                      v-for="approval in getModalApprovalSteps(selectedPelunasan)"
                      :key="approval.step"
                      type="button"
                      :disabled="!approval.enabled || isModalApprovalLoading(selectedPelunasan, approval)"
                      @click="setApprovalByNoBukti(selectedPelunasan, approval)"
                      class="group rounded-2xl border p-4 text-left shadow-sm transition-all duration-200"
                      :class="[
                        approval.value
                          ? 'border-green-200 bg-green-50 text-green-700'
                          : approval.enabled
                            ? 'border-blue-200 bg-blue-50 text-blue-700 hover:-translate-y-0.5 hover:bg-blue-100 hover:shadow-md'
                            : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-500'
                      ]"
                    >
                      <div class="flex items-start gap-3">

                        <div
                          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                          :class="approval.value
                            ? 'bg-green-600 text-white'
                            : approval.enabled
                              ? 'bg-blue-600 text-white group-hover:scale-105'
                              : 'bg-slate-300 text-white'"
                        >
                          <i
                            v-if="isModalApprovalLoading(selectedPelunasan, approval)"
                            class="fa fa-spinner fa-spin"
                          ></i>

                          <i
                            v-else
                            class="fa"
                            :class="approval.value ? 'fa-check' : 'fa-clock'"
                          ></i>
                        </div>

                        <div class="min-w-0">
                          <p class="text-[11px] font-extrabold uppercase tracking-wide opacity-70">
                            {{ approval.label }}
                          </p>

                          <p class="mt-1 text-sm font-extrabold">
                            {{ approval.role }}
                          </p>

                          <p class="mt-1 truncate text-xs font-semibold opacity-80">
                            {{ approval.value || (approval.enabled ? 'Klik untuk approve' : 'Pending') }}
                          </p>
                        </div>

                      </div>
                    </button>
                  </div>
             
          </div>

          <!-- TABLE -->
          <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div class="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white p-5">
              <h4 class="text-lg font-extrabold text-slate-800">
                Rincian Pelunasan Hutang
              </h4>
            </div>

            <div class="overflow-auto">
              <table class="w-full min-w-[850px] text-sm">
                <thead class="bg-slate-100 text-slate-600">
                  <tr>
                    <th class="p-3 text-left text-xs font-bold uppercase">No</th>
                    <th class="p-3 text-left text-xs font-bold uppercase">No BuktiD</th>
                    <th class="p-3 text-left text-xs font-bold uppercase">Tanggal</th>
                    <th class="p-3 text-left text-xs font-bold uppercase">Keterangan</th>
                    <th class="p-3 text-right text-xs font-bold uppercase">Jumlah</th>
                  </tr>
                </thead>

                <tbody class="divide-y divide-slate-100">
                  <tr
                    v-for="(d, idx) in detailPelunasan"
                    :key="idx"
                    :class="idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'"
                  >
                    <td class="p-3">{{ idx + 1 }}</td>
                    <td class="p-3 font-semibold text-slate-700">{{ d.NoBuktiD || '-' }}</td>
                    <td class="p-3">{{ formatTanggal(d.Tanggal) }}</td>
                    <td class="p-3">{{ d.Keterangan || '-' }}</td>
                    <td class="p-3 text-right font-extrabold text-blue-700">
                      {{ formatRupiah(d.Jumlah) }}
                    </td>
                  </tr>

                  <tr class="bg-slate-900 text-white">
                    <td colspan="4" class="p-3 text-right font-extrabold">
                      TOTAL
                    </td>
                    <td class="p-3 text-right font-extrabold text-green-300">
                      {{ formatRupiah(totalPelunasan) }}
                    </td>
                  </tr>

                  <tr v-if="detailPelunasan.length === 0">
                    <td colspan="5" class="p-10 text-center text-slate-500">
                      Detail pelunasan hutang tidak ditemukan.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>

        </div>
      </div>

    </div>
  </div>
</transition>


<!-- MODAL DETAIL PENGELUARAN KAS -->
<transition name="modal-fade">
  <div
    v-if="showPengeluaranModal"
    class="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
  >
    <div class="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">

      <!-- HEADER -->
      <div class="border-b border-slate-200 bg-gradient-to-r from-red-50 to-white px-6 py-5">
        <div class="flex items-center justify-between gap-4">

          <div class="flex items-start gap-4">
            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-700">
              <i class="fa fa-money-bill-wave text-lg"></i>
            </div>

            <div>
              <h3 class="text-xl font-extrabold text-slate-800">
                Detail Pengeluaran Kas
              </h3>

              <p class="mt-1 text-sm text-slate-500">
                No Bukti:
                <span class="font-bold text-slate-700">
                  {{ selectedPengeluaran?.NoBukti || '-' }}
                </span>
              </p>
            </div>
          </div>

          <button
            @click="closePengeluaranModal"
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200"
          >
            <i class="fa fa-times"></i>
          </button>

        </div>
      </div>

      <!-- BODY -->
      <div class="overflow-auto bg-slate-50 p-6">

        <div
          v-if="detailLoading"
          class="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm"
        >
          <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <i class="fa fa-spinner fa-spin text-2xl"></i>
          </div>

          <p class="font-extrabold text-slate-700">
            Memuat detail pengeluaran kas...
          </p>
        </div>

        <div v-else class="space-y-6">

          <!-- SUMMARY -->
          <div class="grid grid-cols-1 gap-4 md:grid-cols-4">

            <div class="rounded-2xl border border-red-100 bg-white p-4 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                No Bukti
              </p>
              <h4 class="mt-1 text-sm font-extrabold text-slate-800">
                {{ selectedPengeluaran?.NoBukti || '-' }}
              </h4>
            </div>

            <div class="rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                Tanggal
              </p>
              <h4 class="mt-1 text-sm font-extrabold text-slate-800">
                {{ formatTanggal(selectedPengeluaran?.Tanggal) }}
              </h4>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                No Rekening
              </p>
              <h4 class="mt-1 text-sm font-extrabold text-slate-800">
                {{ selectedPengeluaran?.NoRekening || '-' }}
              </h4>
            </div>

            <div class="rounded-2xl border border-red-100 bg-white p-4 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                Total Pengeluaran
              </p>
              <h4 class="mt-1 text-lg font-extrabold text-red-700">
                {{ formatRupiah(totalPengeluaran) }}
              </h4>
            </div>

          </div>

       

          <!-- TABLE -->
          <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div class="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white p-5">
              <h4 class="text-lg font-extrabold text-slate-800">
                Rincian Pengeluaran Kas
              </h4>
            </div>

            <div class="overflow-auto">
              <table class="w-full min-w-[850px] text-sm">
                <thead class="bg-slate-100 text-slate-600">
                  <tr>
                    <th class="p-3 text-left text-xs font-bold uppercase">No</th>
                    <th class="p-3 text-left text-xs font-bold uppercase">No BuktiD</th>
                    <th class="p-3 text-left text-xs font-bold uppercase">Tanggal</th>
                    <th class="p-3 text-left text-xs font-bold uppercase">Keterangan</th>
                    <th class="p-3 text-right text-xs font-bold uppercase">Jumlah</th>
                  </tr>
                </thead>

                <tbody class="divide-y divide-slate-100">
                  <tr
                    v-for="(d, idx) in detailPengeluaran"
                    :key="idx"
                    :class="idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'"
                  >
                    <td class="p-3">{{ idx + 1 }}</td>
                    <td class="p-3 font-semibold text-slate-700">{{ d.NoBuktiD || '-' }}</td>
                    <td class="p-3">{{ formatTanggal(d.Tanggal) }}</td>
                    <td class="p-3">{{ d.Keterangan || '-' }}</td>
                    <td class="p-3 text-right font-extrabold text-red-700">
                      {{ formatRupiah(d.Jumlah) }}
                    </td>
                  </tr>

                  <tr class="bg-slate-900 text-white">
                    <td colspan="4" class="p-3 text-right font-extrabold">
                      TOTAL
                    </td>
                    <td class="p-3 text-right font-extrabold text-red-300">
                      {{ formatRupiah(totalPengeluaran) }}
                    </td>
                  </tr>

                  <tr v-if="detailPengeluaran.length === 0">
                    <td colspan="5" class="p-10 text-center text-slate-500">
                      Detail pengeluaran kas tidak ditemukan.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>



           <!-- APPROVAL PENGELUARAN KAS -->
                <div class="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div class="mb-4 flex items-center justify-between">
                    <div>
                      <h4 class="text-lg font-extrabold text-slate-800">
                        Approval Pengeluaran Kas
                      </h4>

                      <p class="mt-1 text-sm text-slate-500">
                        Approval di modal ini akan mengupdate berdasarkan No Bukti.
                      </p>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 gap-4 md:grid-cols-4">
                    <button
                      v-for="approval in getModalApprovalSteps(selectedPengeluaran)"
                      :key="approval.step"
                      type="button"
                      :disabled="!approval.enabled || isModalApprovalLoading(selectedPengeluaran, approval)"
                      @click="setApprovalByNoBukti(selectedPengeluaran, approval)"
                      class="group rounded-2xl border p-4 text-left shadow-sm transition-all duration-200"
                      :class="[
                        approval.value
                          ? 'border-green-200 bg-green-50 text-green-700'
                          : approval.enabled
                            ? 'border-blue-200 bg-blue-50 text-blue-700 hover:-translate-y-0.5 hover:bg-blue-100 hover:shadow-md'
                            : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-500'
                      ]"
                    >
                      <div class="flex items-start gap-3">

                        <div
                          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                          :class="approval.value
                            ? 'bg-green-600 text-white'
                            : approval.enabled
                              ? 'bg-blue-600 text-white group-hover:scale-105'
                              : 'bg-slate-300 text-white'"
                        >
                          <i
                            v-if="isModalApprovalLoading(selectedPengeluaran, approval)"
                            class="fa fa-spinner fa-spin"
                          ></i>

                          <i
                            v-else
                            class="fa"
                            :class="approval.value ? 'fa-check' : 'fa-clock'"
                          ></i>
                        </div>

                        <div class="min-w-0">
                          <p class="text-[11px] font-extrabold uppercase tracking-wide opacity-70">
                            {{ approval.label }}
                          </p>

                          <p class="mt-1 text-sm font-extrabold">
                            {{ approval.role }}
                          </p>

                          <p class="mt-1 truncate text-xs font-semibold opacity-80">
                            {{ approval.value || (approval.enabled ? 'Klik untuk approve' : 'Pending') }}
                          </p>
                        </div>

                      </div>
                    </button>
                  </div>
                </div>
            </div>
      

      </div>

    </div>
  </div>
</transition>

  </div>
</template>