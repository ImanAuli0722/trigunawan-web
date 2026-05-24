<script setup>
import { ref, onMounted,computed  } from 'vue'
import api from '@/services/api'

const dataKas = ref([])
const loading = ref(false)

const userLogin = ref(null)
const userRole = ref(null)
const approvalLoading = ref(null)
const tableCancelLoading = ref(null)
const bulkApprovalLoading = ref(false)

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
  return [
 //  {
  //    step: 'dibuat',
 //     label: 'Dibuat',
  //    role: 'Admin Keuangan',
  //    field: 'dibuat_by',
  //    value: item.dibuat_by,
  //    enabled: !item.dibuat_by && canApprove('dibuat')
 //   },
 //   {
 //     step: 'diperiksa',
  //    label: 'Diperiksa',
  //    role: 'Keuangan / Supervisor',
   //   field: 'diperiksa_by',
  //    value: item.diperiksa_by,
   //   enabled: item.dibuat_by && !item.diperiksa_by && canApprove('diperiksa')
  //  },
  //  {
  //    step: 'diketahui',
  //    label: 'Diketahui',
  //    role: 'Kabag Akunting',
  //    field: 'diketahui_by',
   //   value: item.diketahui_by,
 //     enabled: item.dibuat_by && item.diperiksa_by && !item.diketahui_by && canApprove('diketahui')
  //  },
    {
      step: 'disetujui',
      label: 'Disetujui',
      role: 'Direktur',
      field: 'disetujui_by',
      value: item.disetujui_by,
      enabled:  !item.disetujui_by && canApprove('disetujui')
    }
  ]
}

const setApproval = async (item, approval) => {
  if (!approval.enabled) return

  const loadingKey = `${item.NoBukti}-${item.NoBuktiD}-${approval.step}`
  approvalLoading.value = loadingKey

  try {
    const res = await api.post(`/api/otorisasi/approval/${approval.step}`, {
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

const isApprovalLoading = (item, approval) => {
  return approvalLoading.value === `${item.NoBukti}-${item.NoBuktiD}-${approval.step}`
}

const isTableCancelLoading = (item) => {
  return tableCancelLoading.value === item.NoBukti
}

const isSudahDisetujui = (item) => {
  return String(item.disetujui_by || '').trim() !== ''
}

const canCancelDisetujuiFromTable = (item) => {
  return (
    filterStatusDisetujui.value === 'sudah' &&
    isSudahDisetujui(item) &&
    canApprove('disetujui')
  )
}

const batalDisetujuiFromTable = async (item) => {
  if (!canCancelDisetujuiFromTable(item)) return
const yakin = await openConfirm({
  title: 'Batalkan Persetujuan?',
  message: `Approval disetujui untuk No Bukti ${item.NoBukti} akan dibatalkan.`,
  confirmText: 'Ya, Batalkan',
  cancelText: 'Tidak Jadi',
  type: 'danger'
})

if (!yakin) return

  tableCancelLoading.value = item.NoBukti

  try {
    await api.post('/api/otorisasi/approval-nobukti/disetujui/batal', {
      NoBukti: item.NoBukti
    })

    // kosongkan di tampilan sementara
    item.disetujui_by = ''

    // update data utama
    dataKas.value = dataKas.value.map(row => {
      if (row.NoBukti === item.NoBukti) {
        return {
          ...row,
          disetujui_by: ''
        }
      }

      return row
    })

    await getData()

  } catch (err) {
    console.error('Batal approval gagal:', err)
    alert(err.response?.data?.message || 'Batal approval gagal diproses')
  } finally {
    tableCancelLoading.value = null
  }
}

const setujuiSemua = async () => {
  if (!canApprove('disetujui')) {
    alert('Anda tidak memiliki akses untuk menyetujui data.')
    return
  }

  const dataApprove = dataBelumDisetujuiTampil.value

  if (dataApprove.length === 0) {
    alert('Tidak ada data yang perlu disetujui.')
    return
  }

const yakin = await openConfirm({
  title: 'Setujui Semua Data?',
  message: `Anda akan menyetujui ${dataApprove.length} data yang tampil saat ini. Proses ini akan mengubah status persetujuan transaksi.`,
  confirmText: 'Ya, Setujui Semua',
  cancelText: 'Batal',
  type: 'success'
})

if (!yakin) return
  bulkApprovalLoading.value = true

  try {
    for (const item of dataApprove) {
      const res = await api.post('/api/otorisasi/approval/disetujui', {
        NoBukti: item.NoBukti,
        NoBuktiD: item.NoBuktiD
      })

      item.disetujui_by = res.data?.data?.value || userLogin.value || ''
    }

    await getData()



  } catch (err) {
    console.error('Setujui semua gagal:', err)
    alert(err.response?.data?.message || 'Setujui semua gagal diproses.')
  } finally {
    bulkApprovalLoading.value = false
  }
}



const confirmAction = () => {
  confirmDialog.value.show = false
  confirmDialog.value.resolve?.(true)
}

const cancelConfirm = () => {
  confirmDialog.value.show = false
  confirmDialog.value.resolve?.(false)
}


const confirmDialog = ref({
  show: false,
  title: '',
  message: '',
  confirmText: 'Ya',
  cancelText: 'Batal',
  type: 'warning',
  resolve: null
})

const openConfirm = ({
  title = 'Konfirmasi',
  message = 'Apakah Anda yakin?',
  confirmText = 'Ya',
  cancelText = 'Batal',
  type = 'warning'
}) => {
  return new Promise((resolve) => {
    confirmDialog.value = {
      show: true,
      title,
      message,
      confirmText,
      cancelText,
      type,
      resolve
    }
  })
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




// ambil data
const getData = async () => {
  loading.value = true

  try {
    const res = await api.get('/api/otorisasi')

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
    const res = await api.get('/api/otorisasi/detail-pelunasan', {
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
    const res = await api.get('/api/otorisasi/detail-pengeluaran', {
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

  const dibuatBy = String(item.dibuat_by || '').trim()
  const diperiksaBy = String(item.diperiksa_by || '').trim()
  const diketahuiBy = String(item.diketahui_by || '').trim()
  const disetujuiBy = String(item.disetujui_by || '').trim()

  return [
    {
      step: 'dibuat',
      label: 'Dibuat',
      role: 'Admin Keuangan',
      field: 'dibuat_by',
      value: dibuatBy,
      enabled: !dibuatBy && canApprove('dibuat'),
      cancelable: false
    },
    {
      step: 'diperiksa',
      label: 'Diperiksa',
      role: 'Keuangan / Supervisor',
      field: 'diperiksa_by',
      value: diperiksaBy,
      enabled: dibuatBy && !diperiksaBy && canApprove('diperiksa'),
      cancelable: false
    },
    {
      step: 'diketahui',
      label: 'Diketahui',
      role: 'Kabag Akunting',
      field: 'diketahui_by',
      value: diketahuiBy,
      enabled: dibuatBy && diperiksaBy && !diketahuiBy && canApprove('diketahui'),
      cancelable: false
    },
    {
      step: 'disetujui',
      label: 'Disetujui',
      role: 'Direktur',
      field: 'disetujui_by',
      value: disetujuiBy,

      // Jika belum disetujui, Direktur bisa approve
      enabled: dibuatBy && diperiksaBy && diketahuiBy && !disetujuiBy && canApprove('disetujui'),

      // Jika sudah disetujui, Direktur bisa batalkan
      cancelable: !!disetujuiBy && canApprove('disetujui')
    }
  ]
}

const isModalApprovalLoading = (item, approval) => {
  return modalApprovalLoading.value === `${item?.NoBukti}-${approval.step}`
}

const updateLocalApprovalData = (item, field, value) => {
  if (!item) return

  // Update data di modal yang sedang terbuka
  item[field] = value

  // Update detail pelunasan
  detailPelunasan.value = detailPelunasan.value.map(row => {
    if (row.NoBukti === item.NoBukti) {
      return {
        ...row,
        [field]: value
      }
    }

    return row
  })

  // Update detail pengeluaran
  detailPengeluaran.value = detailPengeluaran.value.map(row => {
    if (row.NoBukti === item.NoBukti) {
      return {
        ...row,
        [field]: value
      }
    }

    return row
  })

  // Update data utama tabel
  dataKas.value = dataKas.value.map(row => {
    if (row.NoBukti === item.NoBukti) {
      return {
        ...row,
        [field]: value
      }
    }

    return row
  })
}

const setApprovalByNoBukti = async (item, approval) => {
  if (!item || !approval.enabled) return

  const loadingKey = `${item.NoBukti}-${approval.step}`
  modalApprovalLoading.value = loadingKey

  try {
    const res = await api.post(`/api/otorisasi/approval-nobukti/${approval.step}`, {
      NoBukti: item.NoBukti
    })

    const approvedBy = res.data?.data?.value || userLogin.value || ''

    updateLocalApprovalData(item, approval.field, approvedBy)

    await getData()

  } catch (err) {
    console.error('Approval modal gagal:', err)
    alert(err.response?.data?.message || 'Approval gagal diproses')
  } finally {
    modalApprovalLoading.value = null
  }
}

const cancelApprovalByNoBukti = async (item, approval) => {
  if (!item || !approval.cancelable) return

const yakin = await openConfirm({
  title: 'Batalkan Persetujuan?',
  message: `Approval disetujui untuk No Bukti ${item.NoBukti} akan dibatalkan.`,
  confirmText: 'Ya, Batalkan',
  cancelText: 'Tidak Jadi',
  type: 'danger'
})

if (!yakin) return
  const loadingKey = `${item.NoBukti}-${approval.step}`
  modalApprovalLoading.value = loadingKey

  try {
    await api.post(`/api/otorisasi/approval-nobukti/${approval.step}/batal`, {
      NoBukti: item.NoBukti
    })

    updateLocalApprovalData(item, approval.field, '')

    await getData()

  } catch (err) {
    console.error('Batal approval gagal:', err)
    alert(err.response?.data?.message || 'Batal approval gagal diproses')
  } finally {
    modalApprovalLoading.value = null
  }
}

const handleApprovalByNoBukti = async (item, approval) => {
  if (approval.cancelable) {
    await cancelApprovalByNoBukti(item, approval)
    return
  }

  await setApprovalByNoBukti(item, approval)
}

const getModalApprovalText = (approval) => {
  if (approval.cancelable) {
    return `${approval.value} - klik batal`
  }

  if (approval.value) {
    return approval.value
  }

  if (approval.enabled) {
    return 'Klik untuk approve'
  }

  return 'Pending'
}

const getModalApprovalButtonClass = (approval) => {
  if (approval.cancelable) {
    return 'border-orange-200 bg-orange-50 text-orange-700 hover:-translate-y-0.5 hover:bg-orange-100 hover:shadow-md'
  }

  if (approval.value) {
    return 'border-green-200 bg-green-50 text-green-700'
  }

  if (approval.enabled) {
    return 'border-blue-200 bg-blue-50 text-blue-700 hover:-translate-y-0.5 hover:bg-blue-100 hover:shadow-md'
  }

  return 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-500'
}

const getModalApprovalIconBoxClass = (approval) => {
  if (approval.cancelable) {
    return 'bg-orange-500 text-white group-hover:scale-105'
  }

  if (approval.value) {
    return 'bg-green-600 text-white'
  }

  if (approval.enabled) {
    return 'bg-blue-600 text-white group-hover:scale-105'
  }

  return 'bg-slate-300 text-white'
}

const getModalApprovalIconClass = (approval) => {
  if (approval.cancelable) {
    return 'fa-rotate-left'
  }

  if (approval.value) {
    return 'fa-check'
  }

  return 'fa-clock'
}
 

const filterNoBukti = ref('')
const filterSupplier = ref('')
const filterKategori = ref('')
const filterStatusDisetujui = ref('belum')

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

const baseFilteredDataKas = computed(() => {
  return dataKas.value.filter(item => {
    const noBukti = String(item.NoBukti || '').toLowerCase()
    const supplier = getSupplierText(item).toLowerCase()
        const kategori = String(
        item.kategori ||
        item.Kategori ||
        item.KATEGORI ||
        ''
        ).toLowerCase()

    const keywordNoBukti = filterNoBukti.value.toLowerCase().trim()
    const keywordSupplier = filterSupplier.value.toLowerCase().trim()
    const keywordKategori = filterKategori.value.toLowerCase().trim()

    const matchNoBukti = !keywordNoBukti || noBukti.includes(keywordNoBukti)
    const matchSupplier = !keywordSupplier || supplier.includes(keywordSupplier)
    const matchKategori = !keywordKategori || kategori.includes(keywordKategori)

    return matchNoBukti && matchSupplier && matchKategori
  })
})

const filteredDataKas = computed(() => {
  return baseFilteredDataKas.value.filter(item => {
    const sudahDisetujui = isSudahDisetujui(item)

    const matchStatusDisetujui =
      filterStatusDisetujui.value === '' ||
      (filterStatusDisetujui.value === 'belum' && !sudahDisetujui) ||
      (filterStatusDisetujui.value === 'sudah' && sudahDisetujui)

    return matchStatusDisetujui
  })
})

const dataBelumDisetujuiTampil = computed(() => {
  return filteredDataKas.value.filter(item => !isSudahDisetujui(item))
})

const totalJumlahDisetujui = computed(() => {
  return baseFilteredDataKas.value
    .filter(item => isSudahDisetujui(item))
    .reduce((sum, item) => {
      return sum + (Number(item.Jumlah) || 0)
    }, 0)
})

const totalJumlahBelumDisetujui = computed(() => {
  return baseFilteredDataKas.value
    .filter(item => !isSudahDisetujui(item))
    .reduce((sum, item) => {
      return sum + (Number(item.Jumlah) || 0)
    }, 0)
})

const totalDataDisetujui = computed(() => {
  return baseFilteredDataKas.value.filter(item => isSudahDisetujui(item)).length
})

const totalDataBelumDisetujui = computed(() => {
  return baseFilteredDataKas.value.filter(item => !isSudahDisetujui(item)).length
})

const resetFilter = () => {
  filterNoBukti.value = ''
  filterSupplier.value = ''
  filterKategori.value = ''
    filterStatusDisetujui.value = 'belum'
}

const kategoriOptions = [
  'Transfer dana',
  'Pembayaran tagihan',
  'Multi Transaksi'
]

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
      class="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/40 backdrop-blur-sm"
    >
      <div class="flex w-[290px] flex-col items-center rounded-3xl bg-white p-6 shadow-2xl">

        <div class="relative mb-4 flex h-20 w-20 items-center justify-center">
          <div class="absolute h-20 w-20 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"></div>

          <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
            <i class="fa fa-wallet text-xl"></i>
          </div>
        </div>

        <h3 class="text-base font-extrabold text-slate-800">
          Memuat Data Otorisasi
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
        <div class="mb-6 overflow-hidden rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-xl shadow-blue-100/40 backdrop-blur">
        <div class="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

            <div class="flex items-center gap-4">
            <div class="relative">
                <div class="absolute inset-0 rounded-3xl bg-blue-400/30 blur-xl"></div>

                <div class="relative flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200">
                <i class="fa fa-building-columns text-xl"></i>
                </div>
            </div>

            <div>
                <div class="mb-1 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-blue-700">
                <span class="h-2 w-2 rounded-full bg-green-500"></span>
                Sistem Otorisasi Aktif
                </div>

                <h3 class="text-2xl font-black tracking-tight text-slate-800 md:text-3xl">
                Data Otorisasi Bank Keluar
                </h3>

                <p class="mt-1 text-sm font-medium text-slate-500">
                Monitoring transaksi bank keluar berdasarkan kategori, supplier, jumlah, dan detail bukti transaksi.
                </p>
            </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-2xl border border-blue-100 bg-blue-600 px-4 py-2 text-xs font-extrabold text-white shadow-lg shadow-blue-100">
                {{ filteredDataKas.length }} Data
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

 

    <!-- MAIN CARD -->
 <div class="overflow-hidden rounded-[2rem] border border-white/80 bg-white/90 shadow-2xl shadow-slate-200/70 backdrop-blur">

      <!-- CARD HEADER -->
     <div class="border-b border-slate-100 bg-gradient-to-r from-white via-blue-50/60 to-indigo-50/60 p-6">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

          <div>
           <h4 class="text-xl font-black tracking-tight text-slate-800">
              📊 Daftar Otorisasi Bank
            </h4>

            <p class="mt-1 text-sm font-medium text-slate-500">
              Data kas ditampilkan berdasarkan transaksi yang tersimpan di sistem.
            </p>
          </div>

          <div class="flex items-center gap-2 text-xs text-slate-500">
            <span class="inline-flex items-center gap-2 rounded-full border border-green-100 bg-green-50 px-3 py-1.5 font-bold text-green-700">
                <span class="h-2 w-2 rounded-full bg-green-500 shadow-sm shadow-green-300"></span>
                Online
                </span>
          </div>

        </div>
      </div>


  
            <!-- FILTER -->
            <!-- FILTER -->
<div class="border-b border-slate-100 bg-white/80 p-6">
  <div class="rounded-[1.5rem] border border-slate-100 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm">

    <div class="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_380px]">

      <!-- FILTER KIRI -->
      <div class="space-y-5">

        <!-- BARIS 1: FILTER KATEGORI -->
        <div>
          <div class="mb-3 flex items-center justify-between">
            <label class="block text-xs font-black uppercase tracking-[0.18em] text-slate-400">
              Kategori Transaksi
            </label>

            <span class="hidden rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-500 md:inline-flex">
              Pilih salah satu kategori
            </span>
          </div>

          <div class="flex flex-wrap gap-2 rounded-[1.25rem] border border-slate-100 bg-white p-2 shadow-inner">

            <label
              class="cursor-pointer rounded-2xl px-4 py-2.5 text-xs font-extrabold transition-all duration-200"
              :class="filterKategori === ''
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-100'
                : 'bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-700'"
            >
              <input
                v-model="filterKategori"
                type="radio"
                value=""
                class="hidden"
              />
              Semua
            </label>

            <label
              v-for="kategori in kategoriOptions"
              :key="kategori"
              class="cursor-pointer rounded-2xl px-4 py-2.5 text-xs font-extrabold transition-all duration-200"
              :class="filterKategori === kategori
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-100'
                : 'bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-700'"
            >
              <input
                v-model="filterKategori"
                type="radio"
                :value="kategori"
                class="hidden"
              />
              {{ kategori }}
            </label>

          </div>
        </div>

        <!-- BARIS 2: STATUS DISETUJUI -->
        <div>
          <div class="mb-3 flex items-center justify-between">
            <label class="block text-xs font-black uppercase tracking-[0.18em] text-slate-400">
              Status Persetujuan
            </label>

            <span class="hidden rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-500 md:inline-flex">
              Filter berdasarkan approval direktur
            </span>
          </div>

          <div class="flex flex-wrap gap-2 rounded-[1.25rem] border border-slate-100 bg-white p-2 shadow-inner">

            <label
              class="cursor-pointer rounded-2xl px-4 py-2.5 text-xs font-extrabold transition-all duration-200"
              :class="filterStatusDisetujui === ''
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-100'
                : 'bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-700'"
            >
              <input
                v-model="filterStatusDisetujui"
                type="radio"
                value=""
                class="hidden"
              />
              Semua
            </label>

            <label
              class="cursor-pointer rounded-2xl px-4 py-2.5 text-xs font-extrabold transition-all duration-200"
              :class="filterStatusDisetujui === 'belum'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-orange-100'
                : 'bg-slate-50 text-slate-600 hover:bg-orange-50 hover:text-orange-700'"
            >
              <input
                v-model="filterStatusDisetujui"
                type="radio"
                value="belum"
                class="hidden"
              />
              Belum Disetujui
            </label>

            <label
              class="cursor-pointer rounded-2xl px-4 py-2.5 text-xs font-extrabold transition-all duration-200"
              :class="filterStatusDisetujui === 'sudah'
                ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-100'
                : 'bg-slate-50 text-slate-600 hover:bg-green-50 hover:text-green-700'"
            >
              <input
                v-model="filterStatusDisetujui"
                type="radio"
                value="sudah"
                class="hidden"
              />
              Disetujui
            </label>

          </div>
        </div>

        <!-- BARIS 3: NO BUKTI, SUPPLIER, RESET -->
        <div class="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr_auto]">

          <!-- FILTER NO BUKTI -->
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

          <!-- FILTER SUPPLIER -->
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

          <!-- RESET -->
          <div class="flex items-end">
            <button
              type="button"
              @click="resetFilter"
              class="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 md:w-auto"
            >
              <i class="fa fa-rotate-left"></i>
              Reset
            </button>
          </div>

        </div>

      </div>

      <!-- SUMMARY KANAN FILTER -->
      <div class="space-y-4">

        <!-- JUMLAH DISETUJUI -->
        <div class="overflow-hidden rounded-[1.5rem] border border-green-100 bg-white p-5 shadow-sm">
          <div class="flex items-start justify-between gap-4">

            <div>
              <p class="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                Jumlah Disetujui
              </p>

              <h3 class="mt-2 text-2xl font-black text-green-600">
                {{ formatRupiah(totalJumlahDisetujui) }}
              </h3>

              <p class="mt-1 text-xs font-bold text-slate-400">
                {{ totalDataDisetujui }} transaksi sudah disetujui
              </p>
            </div>

            <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700">
              <i class="fa fa-check-circle text-xl"></i>
            </div>

          </div>
        </div>

        <!-- JUMLAH BELUM DISETUJUI -->
        <div class="overflow-hidden rounded-[1.5rem] border border-amber-100 bg-white p-5 shadow-sm">
          <div class="flex items-start justify-between gap-4">

            <div>
              <p class="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                Jumlah Belum Disetujui
              </p>

              <h3 class="mt-2 text-2xl font-black text-amber-600">
                {{ formatRupiah(totalJumlahBelumDisetujui) }}
              </h3>

              <p class="mt-1 text-xs font-bold text-slate-400">
                {{ totalDataBelumDisetujui }} transaksi belum disetujui
              </p>
            </div>

            <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <i class="fa fa-clock text-xl"></i>
            </div>

          </div>

                <!-- BUTTON SETUJUI SEMUA -->
                <button
                    type="button"
                    :disabled="bulkApprovalLoading || !canApprove('disetujui') || dataBelumDisetujuiTampil.length === 0"
                    @click="setujuiSemua"
                    class="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-3 text-sm font-black text-white shadow-lg shadow-green-100 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-green-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <i
                    v-if="bulkApprovalLoading"
                    class="fa fa-spinner fa-spin"
                    ></i>

                    <i
                    v-else
                    class="fa fa-check-double"
                    ></i>

                    Setujui Semua
                </button>

        </div>



      </div>

    </div>
  </div>
</div>

      <!-- TABLE WRAPPER -->
      <div class="max-h-[72vh] overflow-auto bg-white">

        <table class="w-full min-w-[980px] text-sm">

          <thead class="sticky top-0 z-20 bg-slate-900 text-white shadow-lg">
            <tr>
              <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                No
              </th>

              <th class="p-3 text-left text-xs font-bold uppercase tracking-wide">
                No Bukti
              </th>

           
              <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                Tanggal
              </th>

          

              <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                Nama Supplier
              </th>

                 <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]" >
                Keterangan
              </th>

              <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                Nominal
              </th>

              


              <th  class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                persetujuan
              </th>

              <th class="p-4 text-left text-[11px] font-black uppercase tracking-[0.18em]">
                Aksi
              </th>
            </tr>
          </thead>


          <tbody class="divide-y divide-slate-100">

         <tr
                v-for="(item, i) in filteredDataKas"
                :key="i"
                class="transition-all duration-200 hover:-translate-y-[1px] hover:bg-blue-50/50 hover:shadow-sm"
                :class="i % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'"
                >

              <!-- NO -->
              <td class="p-3">
                        <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-xs font-black text-blue-700 ring-1 ring-blue-100">
                {{ i + 1 }}
                </span>
              </td>

           
              <!-- NO BUKTI -->
              <td class="p-3">
                <div class="font-bold text-slate-700">
                  {{ item.NoBukti || '-' }}
                </div>
              </td>

             

              <!-- TANGGAL -->
              <td class="p-3">
                <div class="flex items-center gap-3">
                  

                  <div>
                    <div class=" text-slate-700">
                      {{ formatTanggal(item.Tanggal) }}
                    </div>

                  </div>
                </div>
              </td>

            
              <!-- BANK -->
              <td class="p-3">
                <div class=" text-slate-700">
                  {{ item.NamaSupplier || '-' }}
                </div>

              </td>

            

  <!-- Keterangan -->
              <td class="p-3">
                <div class=" text-slate-700">
                  {{ item.Keterangan || '-' }}
                </div>
              </td>

  <!-- JUMLAH -->
              <td class="p-3 text-right">
                <div class="font-extrabold text-blue-700">
                  {{ formatRupiah(item.Jumlah) }}
                </div>

              </td>

              <!-- APPROVAL -->
              <td class="p-3">
                <div class="flex flex-wrap items-center gap-2">

                  <button
                    v-for="approval in getApprovalSteps(item)"
                    :key="approval.step"
                    type="button"
                    :disabled="!approval.enabled || isApprovalLoading(item, approval)"
                    @click="setApproval(item, approval)"
                    class="group inline-flex min-w-[155px] items-center gap-2 rounded-2xl border px-3 py-2 text-left shadow-sm transition-all duration-200"
                    :class="[
                      approval.value
                        ? 'border-green-200 bg-green-50 text-green-700'
                        : approval.enabled
                          ? 'border-blue-200 bg-blue-50 text-blue-700 hover:-translate-y-0.5 hover:bg-blue-100 hover:shadow-md'
                          : 'border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed'
                    ]"
                  >

                    <!-- ICON CHECKLIST -->
                    <span
                      class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition"
                      :class="approval.value
                        ? 'bg-green-600 text-white'
                        : approval.enabled
                          ? 'bg-blue-600 text-white group-hover:scale-105'
                          : 'bg-slate-300 text-white'"
                    >
                      <i
                        v-if="isApprovalLoading(item, approval)"
                        class="fa fa-spinner fa-spin text-xs"
                      ></i>

                      <i
                        v-else
                        class="fa text-xs"
                        :class="approval.value ? 'fa-check' : 'fa-clock'"
                      ></i>
                    </span>

                    <!-- TEXT -->
                    <span class="min-w-0 leading-tight">
                      <span class="block truncate text-[10px] font-extrabold uppercase tracking-wide opacity-70">
                        {{ approval.label }}
                      </span>

                      <span class="block truncate text-xs font-extrabold">
                        {{ approval.role }}
                      </span>

                      <span class="block truncate text-[11px] font-medium opacity-80">
                        {{ approval.value || (approval.enabled ? 'Klik untuk approve' : 'Pending') }}
                      </span>
                    </span>

                  </button>

                </div>
              </td>

              <!-- AKSI -->
        <!-- AKSI -->
                    <td class="p-3 text-center">
                    <div class="flex items-center justify-center gap-2">

                        <!-- TOMBOL BATAL APPROVE MUNCUL SAAT FILTER SUDAH DISETUJUI -->
                        <button
                        v-if="filterStatusDisetujui === 'sudah' && isSudahDisetujui(item)"
                        type="button"
                        :disabled="!canCancelDisetujuiFromTable(item) || isTableCancelLoading(item)"
                        @click="batalDisetujuiFromTable(item)"
                        class="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2.5 text-xs font-black text-white shadow-lg shadow-orange-100 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-orange-200 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                        <i
                            v-if="isTableCancelLoading(item)"
                            class="fa fa-spinner fa-spin"
                        ></i>

                        <i
                            v-else
                            class="fa fa-rotate-left"
                        ></i>

                        Batalkan
                        </button>

                        <!-- TOMBOL DETAIL NORMAL -->
                        <button
                        v-else
                        @click="openDetail(item)"
                        class="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-black text-white shadow-lg shadow-blue-100 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-blue-200"
                        >
                        <i class="fa fa-eye"></i>
                        Detail
                        </button>

                    </div>
                    </td>

            </tr>


            <!-- EMPTY STATE -->
            <tr v-if="filteredDataKas.length === 0 && !loading">
             <td colspan="8" class="p-14 text-center">
                        <div class="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-[2rem] bg-gradient-to-br from-slate-100 to-blue-50 text-slate-400 shadow-inner">
                <i class="fa fa-inbox text-3xl"></i>
                </div>

                <p class="text-lg font-black text-slate-700">
                Belum ada data transaksi
                </p>

                <p class="mt-1 text-sm font-medium text-slate-400">
                Data akan tampil setelah transaksi tersedia atau filter ditemukan.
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
                        :disabled="(!approval.enabled && !approval.cancelable) || isModalApprovalLoading(selectedPelunasan, approval)"
                        @click="handleApprovalByNoBukti(selectedPelunasan, approval)"
                        class="group rounded-2xl border p-4 text-left shadow-sm transition-all duration-200"
                        :class="getModalApprovalButtonClass(approval)"
                        >
                        <div class="flex items-start gap-3">

                            <div
                            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition"
                            :class="getModalApprovalIconBoxClass(approval)"
                            >
                            <i
                                v-if="isModalApprovalLoading(selectedPelunasan, approval)"
                                class="fa fa-spinner fa-spin"
                            ></i>

                            <i
                                v-else
                                class="fa"
                                :class="getModalApprovalIconClass(approval)"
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
                                {{ getModalApprovalText(approval) }}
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
                            :disabled="(!approval.enabled && !approval.cancelable) || isModalApprovalLoading(selectedPengeluaran, approval)"
                            @click="handleApprovalByNoBukti(selectedPengeluaran, approval)"
                            class="group rounded-2xl border p-4 text-left shadow-sm transition-all duration-200"
                            :class="getModalApprovalButtonClass(approval)"
                            >
                            <div class="flex items-start gap-3">

                                <div
                                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition"
                                :class="getModalApprovalIconBoxClass(approval)"
                                >
                                <i
                                    v-if="isModalApprovalLoading(selectedPengeluaran, approval)"
                                    class="fa fa-spinner fa-spin"
                                ></i>

                                <i
                                    v-else
                                    class="fa"
                                    :class="getModalApprovalIconClass(approval)"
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
                                    {{ getModalApprovalText(approval) }}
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

<!-- ELEGANT CONFIRM MODAL -->
<transition name="modal-fade">
  <div
    v-if="confirmDialog.show"
    class="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
  >
    <div class="w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl">

      <!-- HEADER ICON -->
      <div class="flex flex-col items-center px-6 pt-7 text-center">

        <div
          class="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl text-white shadow-lg"
          :class="confirmDialog.type === 'success'
            ? 'bg-gradient-to-br from-green-500 to-emerald-600 shadow-green-100'
            : confirmDialog.type === 'danger'
              ? 'bg-gradient-to-br from-orange-500 to-red-600 shadow-orange-100'
              : 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-100'"
        >
          <i
            class="fa text-2xl"
            :class="confirmDialog.type === 'success'
              ? 'fa-check-double'
              : confirmDialog.type === 'danger'
                ? 'fa-triangle-exclamation'
                : 'fa-circle-question'"
          ></i>
        </div>

        <h3 class="text-xl font-black text-slate-800">
          {{ confirmDialog.title }}
        </h3>

        <p class="mt-2 text-sm font-medium leading-relaxed text-slate-500">
          {{ confirmDialog.message }}
        </p>
      </div>

      <!-- ACTION -->
      <div class="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5">

        <button
          type="button"
          @click="cancelConfirm"
          class="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-600 shadow-sm transition hover:bg-slate-100"
        >
          {{ confirmDialog.cancelText }}
        </button>

        <button
          type="button"
          @click="confirmAction"
          class="rounded-2xl px-4 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5"
          :class="confirmDialog.type === 'success'
            ? 'bg-gradient-to-r from-green-600 to-emerald-600 shadow-green-100'
            : confirmDialog.type === 'danger'
              ? 'bg-gradient-to-r from-orange-500 to-red-600 shadow-orange-100'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-100'"
        >
          {{ confirmDialog.confirmText }}
        </button>

      </div>

    </div>
  </div>
</transition>

  </div>
</template>