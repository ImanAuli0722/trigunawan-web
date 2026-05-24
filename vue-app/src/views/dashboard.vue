<script setup>
import { ref, onMounted, computed, nextTick } from 'vue'
import Chart from 'chart.js/auto'
import api from '@/services/api'
import * as echarts from 'echarts'

const kasMasuk = ref(0)
const kasKeluar = ref(0)
const kasMasuk1 = ref(0)
const kasKeluar1 = ref(0)
const saldo = ref(0)
const user = ref(0)

const hutangList = ref([])
const hutangTotal = ref(0)
const hutangTop10 = ref([])
const loadingHutang = ref(false)
const showModalHutang = ref(false)

const piutangList = ref([])
const piutangTotal = ref(0)
const piutangTop10 = ref([])
const loadingPiutang = ref(false)
const showModalPiutang = ref(false)

const barangList = ref([])
const barangTotal = ref(0)
const barangTotalRp = ref(0)
const barangTop20 = ref([])
const loadingBarang = ref(false)
const showModalBarang = ref(false)


const showModalKasMasuk = ref(false)
const kasMasukList = ref([])
const selectedBulanKasMasuk = ref('')

const showModalKasKeluar = ref(false)
const kasKeluarList = ref([])
const selectedBulanKasKeluar = ref('')

const showModalUserOnline = ref(false)
const usersOnlineStatus = ref([])
const loadingUserOnline = ref(false)

const debitkredit = ref([])

let hutangChartInstance = null
let piutangChartInstance = null
let barangChartInstance = null

const formatTanggal = (tgl) => {
  if (!tgl) return '-'

  const d = new Date(tgl)

  if (Number.isNaN(d.getTime())) return '-'

  const day = String(d.getDate()).padStart(2, '0')

  const month = d.toLocaleString('en-US', {
    month: 'short'
  })

  const year = String(d.getFullYear()).slice(-2)

  return `${day}-${month}-${year}`
}

const formatTanggalLengkap = (tanggal) => {
  if (!tanggal) return '-'

  const d = new Date(tanggal)

  if (Number.isNaN(d.getTime())) return '-'

  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const piutangRankingTop8 = computed(() => {
  return [...piutangTop10.value]
    .filter(item => Number(item.total || 0) > 0)
    .sort((a, b) => Number(b.total || 0) - Number(a.total || 0))
    .slice(0, 8)
})

const totalPiutangTop8 = computed(() => {
  return piutangRankingTop8.value.reduce((sum, item) => {
    return sum + Number(item.total || 0)
  }, 0)
})

const formatRupiah = (value, compact = false) => {
  const numValue = Number(value || 0)

  if (compact) {
    return new Intl.NumberFormat('id-ID', {
      style: 'decimal',
      maximumFractionDigits: 3,
      notation: 'compact',
      compactDisplay: 'short'
    }).format(numValue)
  }

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
    notation: 'standard'
  }).format(numValue)
}

const animateValue = (refVar, endValue, duration = 200) => {
  let start = 0
  const finalValue = Number(endValue || 0)
  const increment = finalValue / (duration / 32)

  const timer = setInterval(() => {
    start += increment

    if (start >= finalValue) {
      refVar.value = finalValue
      clearInterval(timer)
    } else {
      refVar.value = Math.floor(start)
    }
  }, 32)
}

const barangTableTop20 = computed(() => {
  return [...barangTop20.value]
    .sort((a, b) => Number(b.totalRp || 0) - Number(a.totalRp || 0))
    .slice(0, 20)
})

const formatNumber = (value) => {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 2
  }).format(Number(value || 0))
}


const diffMasuk = computed(() => kasMasuk.value - kasMasuk1.value)
const diffKeluar = computed(() => kasKeluar.value - kasKeluar1.value)

const persenMasuk = computed(() => {
  if (kasMasuk1.value == 0) return 0
  return ((diffMasuk.value / kasMasuk1.value) * 100).toFixed(1)
})

const persenKeluar = computed(() => {
  if (kasKeluar1.value == 0) return 0
  return ((diffKeluar.value / kasKeluar1.value) * 100).toFixed(1)
})

const barMasuk = computed(() => {
  const persen = Math.min(Math.abs(Number(persenMasuk.value)), 100)
  return `${persen}%`
})

const barKeluar = computed(() => {
  const persen = Math.min(Math.abs(Number(persenKeluar.value)), 100)
  return `${persen}%`
})

const totalKasMasuk = computed(() => {
  return kasMasukList.value.reduce((total, item) => {
    return total + Number(item.debit || 0)
  }, 0)
})

const totalKasKeluar = computed(() => {
  return kasKeluarList.value.reduce((total, item) => {
    return total + Number(item.kredit || 0)
  }, 0)
})

const totalDebit = computed(() => {
  return debitkredit.value.reduce((total, row) => {
    return total + Number(row.debit || 0)
  }, 0)
})

const totalKredit = computed(() => {
  return debitkredit.value.reduce((total, row) => {
    return total + Number(row.kredit || 0)
  }, 0)
})

const hutangFiltered = computed(() => {
  return hutangList.value.filter(i => Number(i.total || 0) > 0)
})

const piutangFiltered = computed(() => {
  return piutangList.value.filter(i => Number(i.total || 0) > 0)
})

const totalOnline = computed(() => {
  return usersOnlineStatus.value.filter(user => user.status === 'Online').length
})

const totalOffline = computed(() => {
  return usersOnlineStatus.value.filter(user => user.status === 'Offline').length
})

const waktuRelatif = (tanggal) => {
  if (!tanggal) return '-'

  const now = new Date()
  const target = new Date(tanggal)

  if (Number.isNaN(target.getTime())) return '-'

  const diffMs = now - target
  const diffMenit = Math.floor(diffMs / 60000)

  if (diffMenit < 1) return 'Baru saja'
  if (diffMenit < 60) return `${diffMenit} menit lalu`

  const diffJam = Math.floor(diffMenit / 60)

  if (diffJam < 24) return `${diffJam} jam lalu`

  const diffHari = Math.floor(diffJam / 24)

  return `${diffHari} hari lalu`
}

const hutangDonutColors = [
  '#dc2626',
  '#ea580c',
  '#f59e0b',
  '#7c3aed',
  '#2563eb',
  '#0891b2',
  '#16a34a',
  '#4f46e5',
  '#db2777',
  '#94a3b8'
]

const hutangLegendList = computed(() => {
  const dataAll = [...hutangList.value]
    .filter(item => Number(item.total || 0) > 0)
    .sort((a, b) => Number(b.total || 0) - Number(a.total || 0))

  const dataTop = dataAll.slice(0, 9)

  const totalTop = dataTop.reduce((sum, item) => {
    return sum + Number(item.total || 0)
  }, 0)

  const totalSemua = dataAll.reduce((sum, item) => {
    return sum + Number(item.total || 0)
  }, 0)

  const totalLainnya = totalSemua - totalTop
  const jumlahSupplierLainnya = dataAll.length - dataTop.length

  const result = dataTop.map((item, index) => ({
    nama: item.nama,
    total: Number(item.total || 0),
    color: hutangDonutColors[index % hutangDonutColors.length],
    jumlahSupplier: 1
  }))

  if (totalLainnya > 0) {
    result.push({
      nama: `Lainnya (${jumlahSupplierLainnya} supplier)`,
      total: totalLainnya,
      color: '#94a3b8',
      jumlahSupplier: jumlahSupplierLainnya
    })
  }

  return result
})

const totalHutangLegend = computed(() => {
  return hutangLegendList.value.reduce((sum, item) => {
    return sum + Number(item.total || 0)
  }, 0)
})


const getSummary = async () => {
  try {
    const res = await api.get('/api/dashboard/summary')

    animateValue(kasMasuk, res.data.kasMasuk)
    animateValue(kasKeluar, res.data.kasKeluar)
    animateValue(kasMasuk1, res.data.kasMasuk1)
    animateValue(kasKeluar1, res.data.kasKeluar1)
    animateValue(saldo, res.data.saldo)
    animateValue(user, res.data.user)
  } catch (err) {
    console.error(err)
  }
}

const getdebitkredit = async () => {
  try {
    const res = await api.get('/api/dashboard/debitkredit')
    debitkredit.value = res.data || []
  } catch (err) {
    console.error(err)
  }
}

const getmutasihutang = async () => {
  loadingHutang.value = true
  await nextTick()

  try {
    const res = await api.get('/api/dashboard/mutasihutang')

    hutangList.value = res.data.hutangList || []
    hutangTop10.value = res.data.hutangTop10 || []
    animateValue(hutangTotal, res.data.hutangTotal || 0)
        await nextTick()
    renderHutangChart()
  } catch (err) {
    console.error(err)
  } finally {
    setTimeout(() => {
      loadingHutang.value = false
    }, 400)
  }
}

const getmutasipiutang = async () => {
  loadingPiutang.value = true
  await nextTick()

  try {
    const res = await api.get('/api/dashboard/mutasipiutang')

    piutangList.value = res.data.piutangList || []
    piutangTop10.value = res.data.piutangTop10 || []
    animateValue(piutangTotal, res.data.piutangTotal || 0)
     await nextTick()
    renderPiutangChart()

  } catch (err) {
    console.error(err)
  } finally {
    setTimeout(() => {
      loadingPiutang.value = false
    }, 400)
  }
}

const getDetailKasMasuk = async (bulan) => {
  try {
    selectedBulanKasMasuk.value = bulan

    const endpoint = bulan === 'bulanIni'
      ? '/api/dashboard/kasmasuk/bulanini'
      : '/api/dashboard/kasmasuk/bulanlalu'

    const res = await api.get(endpoint)

    kasMasukList.value = res.data || []
    showModalKasMasuk.value = true
  } catch (err) {
    console.error(err)
  }
}

const getDetailKasKeluar = async (bulan) => {
  try {
    selectedBulanKasKeluar.value = bulan

    const endpoint = bulan === 'bulanIni'
      ? '/api/dashboard/kaskeluar/bulanini'
      : '/api/dashboard/kaskeluar/bulanlalu'

    const res = await api.get(endpoint)

    kasKeluarList.value = res.data || []
    showModalKasKeluar.value = true
  } catch (err) {
    console.error(err)
  }
}

const getmutasibarang = async () => {
  loadingBarang.value = true
  await nextTick()

  try {
    const res = await api.get('/api/dashboard/mutasibarang',{
       params: {
        jenis: selectedJenisBarang.value
      }
    })

    barangList.value = res.data.barangList || []
    barangTop20.value = res.data.barangTop20 || []

    animateValue(barangTotal, res.data.barangTotal || 0)
    animateValue(barangTotalRp, res.data.barangTotalRp || 0)

        await nextTick()
    renderBarangChart()

  } catch (err) {
    console.error(err)
  } finally {
    setTimeout(() => {
      loadingBarang.value = false
    }, 400)
  }
}

const selectedJenisBarang = ref('BATU BARA')

const jenisBarangOptions = [
  {
    label: 'Batu Bara',
    value: 'BATU BARA'
  },
  {
    label: 'Obat',
    value: 'OBAT'
  },
  {
    label: 'Plastik',
    value: 'PLASTIK'
  }
]

const selectedJenisBarangLabel = computed(() => {
  return jenisBarangOptions.find(item => item.value === selectedJenisBarang.value)?.label || selectedJenisBarang.value
})


const openModalUserOnline = async () => {
  showModalUserOnline.value = true
  await getUsersOnlineStatus()
}

const getUsersOnlineStatus = async () => {
  try {
    loadingUserOnline.value = true

    const response = await api.get('/api/auth/online-status')

    usersOnlineStatus.value = response.data.data || []
  } catch (error) {
    console.error('Gagal mengambil data user online:', error)
    usersOnlineStatus.value = []
  } finally {
    loadingUserOnline.value = false
  }
}

const makeGradient = (ctx, from, to) => {
  const gradient = ctx.createLinearGradient(0, 0, 500, 0)
  gradient.addColorStop(0, from)
  gradient.addColorStop(1, to)

  return gradient
}

const chartColors = [
  { from: '#2563eb', to: '#60a5fa', border: '#1d4ed8' },
  { from: '#7c3aed', to: '#a78bfa', border: '#6d28d9' },
  { from: '#db2777', to: '#f472b6', border: '#be185d' },
  { from: '#ea580c', to: '#fb923c', border: '#c2410c' },
  { from: '#16a34a', to: '#4ade80', border: '#15803d' },
  { from: '#0891b2', to: '#22d3ee', border: '#0e7490' },
  { from: '#ca8a04', to: '#facc15', border: '#a16207' },
  { from: '#dc2626', to: '#f87171', border: '#b91c1c' },
  { from: '#4f46e5', to: '#818cf8', border: '#4338ca' },
  { from: '#0f766e', to: '#5eead4', border: '#115e59' }
]

const renderHutangChart = () => {
  const el = document.getElementById('chartHutang')
  if (!el) return

  const dataAllHutang = [...hutangList.value]
    .filter(item => Number(item.total || 0) > 0)
    .sort((a, b) => Number(b.total || 0) - Number(a.total || 0))

  const dataTop = dataAllHutang.slice(0, 9)

  const totalTop = dataTop.reduce((sum, item) => {
    return sum + Number(item.total || 0)
  }, 0)

  const totalSemua = dataAllHutang.reduce((sum, item) => {
    return sum + Number(item.total || 0)
  }, 0)

  const totalLainnya = totalSemua - totalTop

  const jumlahSupplierLainnya = dataAllHutang.length - dataTop.length

  const dataDonut = dataTop.map(item => ({
    name: item.nama,
    value: Number(item.total || 0),
    jumlahSupplier: 1,
    isLainnya: false
  }))

  if (totalLainnya > 0) {
    dataDonut.push({
      name: `Lainnya (${jumlahSupplierLainnya} supplier)`,
      value: totalLainnya,
      jumlahSupplier: jumlahSupplierLainnya,
      isLainnya: true
    })
  }

  const oldChart = echarts.getInstanceByDom(el)

  if (oldChart) {
    oldChart.dispose()
  }

  hutangChartInstance = echarts.init(el)

  const option = {
    animation: true,
    animationDuration: 1300,
    animationEasing: 'cubicOut',
    animationDurationUpdate: 800,
    animationEasingUpdate: 'cubicInOut',

    color: hutangDonutColors,

    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 23, 42, 0.96)',
      borderColor: 'rgba(148, 163, 184, 0.35)',
      borderWidth: 1,
      padding: 12,
      textStyle: {
        color: '#e2e8f0',
        fontSize: 12
      },
      formatter(params) {
        const item = params.data
        const nilai = Number(item.value || 0)
        const percent = totalSemua
          ? ((nilai / totalSemua) * 100).toFixed(2)
          : 0

        const labelSupplier = item.isLainnya
          ? `${item.jumlahSupplier} supplier digabung`
          : '1 supplier'

        return `
          <div style="min-width:240px">
            <div style="font-weight:800;font-size:13px;color:#fff;margin-bottom:8px">
              ${params.name}
            </div>
            <div>Saldo Hutang: <b style="color:#fecaca">${formatRupiah(nilai)}</b></div>
            <div>Kontribusi: <b>${percent}%</b></div>
            <div>Jumlah: <b>${labelSupplier}</b></div>
          </div>
        `
      }
    },

    legend: {
      show: false,
      type: 'scroll',
      orient: 'vertical',
      right: 8,
      top: 'center',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: {
        color: '#475569',
        fontSize: 12,
        fontWeight: 600
      },
      formatter(name) {
        const item = dataDonut.find(row => row.name === name)
        const nilai = item ? Number(item.value || 0) : 0

        const namaPendek = name.length > 18
          ? name.substring(0, 18) + '...'
          : name

        return `${namaPendek}  ${formatRupiah(nilai, true)}`
      }
    },

    graphic: [
      {
        type: 'text',
        left: '30%',
        top: '42%',
        style: {
          text: formatRupiah(totalSemua, true),
          textAlign: 'center',
          fill: '#0f172a',
          fontSize: 24,
          fontWeight: 900
        }
      },
      {
        type: 'text',
        left: '30%',
        top: '50%',
        style: {
          text: 'Total Hutang',
          textAlign: 'center',
          fill: '#64748b',
          fontSize: 12,
          fontWeight: 700
        }
      },
      {
        type: 'text',
        left: '30%',
        top: '55%',
        style: {
          text: `${dataAllHutang.length} supplier`,
          textAlign: 'center',
          fill: '#94a3b8',
          fontSize: 11,
          fontWeight: 600
        }
      }
    ],

    series: [
      {
        name: 'Mutasi Hutang',
        type: 'pie',
        radius: ['48%', '76%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: true,
        padAngle: 3,
        minAngle: 3,

        itemStyle: {
          borderRadius: 10,
          borderColor: '#ffffff',
          borderWidth: 3
        },

        label: {
          show: true,
          color: '#334155',
          fontSize: 11,
          fontWeight: 800,
          formatter(params) {
            return `${formatRupiah(params.value, true)}\n${params.percent.toFixed(1)}%`
          }
        },

        labelLine: {
          length: 10,
          length2: 8,
          smooth: true,
          lineStyle: {
            color: '#94a3b8'
          }
        },

        emphasis: {
          scale: true,
          scaleSize: 10,
          itemStyle: {
            shadowBlur: 20,
            shadowColor: 'rgba(220, 38, 38, 0.32)'
          },
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 900
          }
        },

        data: dataDonut
      }
    ]
  }

  hutangChartInstance.setOption(option)

  hutangChartInstance.on('click', () => {
    showModalHutang.value = true
  })

  window.addEventListener('resize', () => {
    hutangChartInstance?.resize()
  })
}

const renderPiutangChart = () => {
  const el = document.getElementById('chartPiutang')
  if (!el) return

  const rankingDesc = [...piutangRankingTop8.value]

  const rawData = [...rankingDesc].sort((a, b) => {
    return Number(a.total || 0) - Number(b.total || 0)
  })

  const totalPiutangChart = rawData.reduce((sum, item) => {
    return sum + Number(item.total || 0)
  }, 0)

  const maxValue = Math.max(
    ...rawData.map(item => Number(item.total || 0)),
    1
  )

  const oldChart = echarts.getInstanceByDom(el)

  if (oldChart) {
    oldChart.dispose()
  }

  piutangChartInstance = echarts.init(el)

  const colors = [
    '#0ea5e9',
    '#2563eb',
    '#4f46e5',
    '#7c3aed',
    '#9333ea',
    '#db2777',
    '#f59e0b',
    '#ef4444'
  ]

  const series = rawData.map((item, index) => {
    const nilai = Number(item.total || 0)
    const sisa = Math.max(maxValue - nilai, 0)

    const innerRadius = 18 + (index * 8)
    const outerRadius = innerRadius + 6

    return {
      name: item.nama,
      type: 'pie',
      radius: [`${innerRadius}%`, `${outerRadius}%`],
      center: ['50%', '52%'],
      startAngle: 90,
      clockwise: true,
      silent: false,
      avoidLabelOverlap: false,
      label: {
        show: false
      },
      labelLine: {
        show: false
      },
      data: [
        {
          value: nilai,
          name: item.nama,
          itemStyle: {
            color: colors[index % colors.length],
            borderRadius: 10,
            borderColor: '#ffffff',
            borderWidth: 2,
            shadowBlur: 10,
            shadowColor: 'rgba(37, 99, 235, 0.18)'
          }
        },
        {
          value: sisa,
          name: '__sisa__',
          tooltip: {
            show: false
          },
          itemStyle: {
            color: 'rgba(226, 232, 240, 0.65)',
            borderColor: '#ffffff',
            borderWidth: 2
          }
        }
      ]
    }
  })

  const option = {
    animation: true,
    animationDuration: 1300,
    animationEasing: 'cubicOut',
    animationDurationUpdate: 700,
    animationEasingUpdate: 'cubicInOut',

    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 23, 42, 0.96)',
      borderColor: 'rgba(148, 163, 184, 0.35)',
      borderWidth: 1,
      padding: 12,
      textStyle: {
        color: '#e2e8f0',
        fontSize: 12
      },
      formatter(params) {
        if (params.name === '__sisa__') return ''

        const nilai = Number(params.value || 0)

        const persenTotal = totalPiutangChart
          ? ((nilai / totalPiutangChart) * 100).toFixed(2)
          : 0

        const persenTerbesar = maxValue
          ? ((nilai / maxValue) * 100).toFixed(2)
          : 0

        return `
          <div style="min-width:240px">
            <div style="font-weight:800;font-size:13px;color:#fff;margin-bottom:8px">
              ${params.seriesName}
            </div>
            <div>Saldo Piutang: <b style="color:#93c5fd">${formatRupiah(nilai)}</b></div>
            <div>Kontribusi Top 8: <b>${persenTotal}%</b></div>
            <div>Terhadap Terbesar: <b>${persenTerbesar}%</b></div>
          </div>
        `
      }
    },

    graphic: [
      {
        type: 'text',
        left: 'center',
        top: '42%',
        style: {
          text: formatRupiah(totalPiutangChart, true),
          textAlign: 'center',
          fill: '#0f172a',
          fontSize: 22,
          fontWeight: 900
        }
      },
      {
        type: 'text',
        left: 'center',
        top: '49%',
        style: {
          text: 'Top 8 Piutang',
          textAlign: 'center',
          fill: '#64748b',
          fontSize: 12,
          fontWeight: 700
        }
      },
      {
        type: 'text',
        left: 'center',
        top: '54%',
        style: {
          text: `${rawData.length} Customer`,
          textAlign: 'center',
          fill: '#94a3b8',
          fontSize: 11,
          fontWeight: 600
        }
      }
    ],

    series
  }

  piutangChartInstance.setOption(option)

  piutangChartInstance.on('click', (params) => {
    if (params.name !== '__sisa__') {
      showModalPiutang.value = true
    }
  })

  window.addEventListener('resize', () => {
    piutangChartInstance?.resize()
  })
}

const renderBarangChart = () => {
  const el = document.getElementById('chartBarang')
  if (!el) return

  const getBarangRp = (item) => {
    return Number(item.totalRp ?? item.totalrp ?? item.rp ?? 0)
  }

  const getBarangQty = (item) => {
    return Number(item.total ?? item.qty ?? 0)
  }

  const dataBarang = [...barangTop20.value]
    .sort((a, b) => getBarangRp(b) - getBarangRp(a))
    .slice(0, 10)

  const totalNilai = dataBarang.reduce((sum, item) => {
    return sum + getBarangRp(item)
  }, 0)

  const totalQty = dataBarang.reduce((sum, item) => {
    return sum + getBarangQty(item)
  }, 0)

  const oldChart = echarts.getInstanceByDom(el)

  if (oldChart) {
    oldChart.dispose()
  }

  barangChartInstance = echarts.init(el)

  const option = {
    animation: true,
    animationDuration: 1300,
    animationEasing: 'cubicOut',
    animationDurationUpdate: 800,
    animationEasingUpdate: 'cubicInOut',

    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 23, 42, 0.96)',
      borderColor: 'rgba(148, 163, 184, 0.35)',
      borderWidth: 1,
      padding: 12,
      textStyle: {
        color: '#e2e8f0',
        fontSize: 12
      },
      formatter(params) {
        const item = params.data
        const nilai = Number(item.value || 0)
        const percent = totalNilai
          ? ((nilai / totalNilai) * 100).toFixed(2)
          : 0

        return `
          <div style="min-width:230px">
            <div style="font-weight:800;font-size:13px;color:#fff;margin-bottom:8px">
              ${params.name}
            </div>
            <div>Nilai Stok: <b style="color:#93c5fd">${formatRupiah(nilai)}</b></div>
            <div>Qty/Stok: <b>${item.qty}</b></div>
            <div>Kontribusi: <b>${percent}%</b></div>
          </div>
        `
      }
    },

legend: {
  type: 'scroll',
  orient: 'vertical',
  right: 10,
  top: 'center',
  itemWidth: 12,
  itemHeight: 12,
  textStyle: {
    color: '#475569',
    fontSize: 12,
    fontWeight: 600
  },
  formatter(name) {
    const item = dataBarang.find(row => row.nama === name)
    const nilai = item ? getBarangRp(item) : 0

    const namaPendek = name.length > 16
      ? name.substring(0, 16) + '...'
      : name

    return `${namaPendek}  ${formatRupiah(nilai, true)}`
  }
},

    graphic: [
      {
        type: 'text',
        left: '27%',
        top: '43%',
        style: {
          text: formatRupiah(totalNilai, true),
          textAlign: 'center',
          fill: '#0f172a',
          fontSize: 24,
          fontWeight: 900
        }
      },
      {
        type: 'text',
        left: '27%',
        top: '50%',
        style: {
          text: `Total ${selectedJenisBarangLabel.value}`,
          textAlign: 'center',
          fill: '#64748b',
          fontSize: 12,
          fontWeight: 700
        }
      },
      {
        type: 'text',
        left: '27%',
        top: '55%',
        style: {
          text: `Qty: ${totalQty}`,
          textAlign: 'center',
          fill: '#94a3b8',
          fontSize: 11,
          fontWeight: 600
        }
      }
    ],

    series: [
      {
        name: `Mutasi Barang ${selectedJenisBarangLabel.value}`,
        type: 'pie',
        radius: ['48%', '76%'],
        center: ['32%', '50%'],
        avoidLabelOverlap: true,
        padAngle: 3,
        minAngle: 3,

        itemStyle: {
          borderRadius: 10,
          borderColor: '#ffffff',
          borderWidth: 3
        },

       label: {
        show: true,
        color: '#334155',
        fontSize: 11,
        fontWeight: 800,
        formatter(params) {
          const nama = String(params.name || '')

          const namaPendek = nama.length > 12
            ? nama.substring(0, 12) + '...'
            : nama

          return `${namaPendek}\n${formatRupiah(params.value, true)}`
        }
      },

        labelLine: {
          length: 10,
          length2: 8,
          smooth: true,
          lineStyle: {
            color: '#94a3b8'
          }
        },

        emphasis: {
          scale: true,
          scaleSize: 10,
          itemStyle: {
            shadowBlur: 20,
            shadowColor: 'rgba(15, 23, 42, 0.28)'
          },
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 900
          }
        },

        data: dataBarang.map((item) => ({
          name: item.nama,
          value: getBarangRp(item),
          qty: getBarangQty(item),
          qtyBeli: Number(item.qtyBeli || 0),
          qtyPakai: Number(item.qtyPakai || 0),
          qtySo: Number(item.qtySo || 0)
        }))
      }
    ]
  }

  barangChartInstance.setOption(option)

  barangChartInstance.on('click', () => {
    showModalBarang.value = true
  })

  window.addEventListener('resize', () => {
    barangChartInstance?.resize()
  })
}

onMounted(async () => {
  await getSummary()
  await getdebitkredit()
  await getmutasihutang()
  await getmutasipiutang()
    await getmutasibarang()
  await nextTick()


})
</script>

<template>
  <div class="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-100 via-gray-100 to-slate-200 p-6 text-slate-800">

    <!-- BACKGROUND SOFT -->
    <div class="pointer-events-none absolute inset-0">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.22),_transparent_35%),radial-gradient(circle_at_top_right,_rgba(59,130,246,0.10),_transparent_30%),linear-gradient(135deg,_#f8fafc_0%,_#f1f5f9_45%,_#e2e8f0_100%)]"></div>
      <div class="absolute -left-24 top-20 h-80 w-80 rounded-full bg-white/70 blur-3xl"></div>
      <div class="absolute right-0 top-40 h-96 w-96 rounded-full bg-blue-100/50 blur-3xl"></div>
      <div class="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-slate-300/30 blur-3xl"></div>
      <div class="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.035)_1px,transparent_1px)] bg-[size:42px_42px]"></div>
    </div>

    <div class="relative z-10">

      <!-- HEADER -->
      <div class="mb-6 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-300/40">
        <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div class="flex items-center gap-3">
              <span class="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 ring-1 ring-emerald-200">
                <i class="fa fa-chart-line"></i>
              </span>

              <div>
                <h2 class="text-2xl font-extrabold text-slate-800">
                  Dashboard Keuangan
                </h2>
                <p class="text-sm text-slate-500">
                  Ringkasan data kas perusahaan bulan berjalan
                </p>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              Bulan Ini
            </span>

            <span class="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
              {{ new Date().toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
              }) }}
            </span>
          </div>
        </div>
      </div>

      <!-- CARD SUMMARY -->
      <div class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

        <!-- Kas Masuk -->
        <div class="group relative overflow-hidden rounded-3xl border border-emerald-200 bg-white p-5 shadow-lg shadow-slate-300/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-200/60">
          <div class="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-emerald-50"></div>

          <div class="relative">
            <div class="mb-5 flex items-start justify-between gap-3">
              <div>
                <p class="text-sm font-semibold text-slate-500">
                  Kas Masuk
                </p>
                <h3
                  @click.stop="getDetailKasMasuk('bulanIni')"
                  class="mt-2 cursor-pointer text-2xl font-extrabold text-emerald-600"
                >
                  {{ formatRupiah(kasMasuk) }}
                </h3>
              </div>

              <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 ring-1 ring-emerald-200">
                <i class="fa fa-arrow-down"></i>
              </div>
            </div>

            <div class="mb-4 flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2">
              <span class="text-xs font-semibold text-emerald-700">
                Bulan ini
              </span>

              <span
                class="rounded-full px-2.5 py-1 text-xs font-bold"
                :class="diffMasuk >= 0
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-red-100 text-red-600'"
              >
                <span v-if="diffMasuk >= 0">▲</span>
                <span v-else>▼</span>
                {{ persenMasuk }}%
              </span>
            </div>

            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-400">Bulan lalu</span>
                <span
                  @click.stop="getDetailKasMasuk('bulanLalu')"
                  class="cursor-pointer font-semibold text-slate-700"
                >
                  {{ formatRupiah(kasMasuk1) }}
                </span>
              </div>

              <div class="flex justify-between">
                <span class="text-slate-400">Selisih</span>
                <span
                  class="font-bold"
                  :class="diffMasuk >= 0 ? 'text-emerald-600' : 'text-red-500'"
                >
                  {{ diffMasuk >= 0 ? '+' : '-' }}
                  {{ formatRupiah(Math.abs(diffMasuk)) }}
                </span>
              </div>
            </div>

            <div class="mt-4">
              <div class="mb-1 flex justify-between text-xs text-slate-400">
                <span>Performa</span>
                <span>{{ diffMasuk >= 0 ? 'Meningkat' : 'Menurun' }}</span>
              </div>

              <div class="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-300"
                  :style="{ width: barMasuk }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Kas Keluar -->
        <div class="group relative overflow-hidden rounded-3xl border border-red-200 bg-white p-5 shadow-lg shadow-slate-300/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-red-200/60">
          <div class="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-red-50"></div>

          <div class="relative">
            <div class="mb-5 flex items-start justify-between gap-3">
              <div>
                <p class="text-sm font-semibold text-slate-500">
                  Kas Keluar
                </p>
                <h3
                  @click.stop="getDetailKasKeluar('bulanIni')"
                  class="mt-2 cursor-pointer text-2xl font-extrabold text-red-500"
                >
                  {{ formatRupiah(kasKeluar) }}
                </h3>
              </div>

              <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-500 ring-1 ring-red-200">
                <i class="fa fa-arrow-up"></i>
              </div>
            </div>

            <div class="mb-4 flex items-center justify-between rounded-xl border border-red-100 bg-red-50 px-3 py-2">
              <span class="text-xs font-semibold text-red-700">
                Bulan ini
              </span>

              <span
                class="rounded-full px-2.5 py-1 text-xs font-bold"
                :class="diffKeluar <= 0
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-red-100 text-red-600'"
              >
                <span v-if="diffKeluar >= 0">▲</span>
                <span v-else>▼</span>
                {{ persenKeluar }}%
              </span>
            </div>

            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-400">Bulan lalu</span>
                <span
                  @click.stop="getDetailKasKeluar('bulanLalu')"
                  class="cursor-pointer font-semibold text-slate-700"
                >
                  {{ formatRupiah(kasKeluar1) }}
                </span>
              </div>

              <div class="flex justify-between">
                <span class="text-slate-400">Selisih</span>
                <span
                  class="font-bold"
                  :class="diffKeluar <= 0 ? 'text-emerald-600' : 'text-red-500'"
                >
                  {{ diffKeluar >= 0 ? '+' : '-' }}
                  {{ formatRupiah(Math.abs(diffKeluar)) }}
                </span>
              </div>
            </div>

            <div class="mt-4">
              <div class="mb-1 flex justify-between text-xs text-slate-400">
                <span>Kontrol biaya</span>
                <span>{{ diffKeluar <= 0 ? 'Lebih hemat' : 'Naik' }}</span>
              </div>

              <div class="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-red-500 to-orange-300"
                  :style="{ width: barKeluar }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Saldo -->
        <div class="group relative overflow-hidden rounded-3xl border border-blue-200 bg-white p-5 shadow-lg shadow-slate-300/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-200/60">
          <div class="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-blue-50"></div>

          <div class="relative">
            <div class="mb-5 flex items-start justify-between gap-3">
              <div>
                <p class="text-sm font-semibold text-slate-500">
                  Saldo Kas
                </p>
                <h3 class="mt-2 text-2xl font-extrabold text-blue-600">
                  {{ formatRupiah(saldo) }}
                </h3>
              </div>

              <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 ring-1 ring-blue-200">
                <i class="fa fa-wallet"></i>
              </div>
            </div>

            <div
              class="mb-4 rounded-xl border px-3 py-2 text-xs font-bold"
              :class="saldo >= 0
                ? 'border-blue-100 bg-blue-50 text-blue-700'
                : 'border-red-100 bg-red-50 text-red-600'"
            >
              {{ saldo >= 0 ? 'Saldo tersedia' : 'Saldo minus' }}
            </div>

            <div class="mt-4 rounded-2xl border border-blue-100 bg-blue-50 p-3">
              <p class="text-xs leading-relaxed text-blue-700">
                Saldo akhir berdasarkan akumulasi transaksi kas masuk dan kas keluar.
              </p>
            </div>
          </div>
        </div>

        <!-- User Aktif -->
        <div
          @click="openModalUserOnline"
          class="group relative cursor-pointer overflow-hidden rounded-3xl border border-cyan-200 bg-white p-5 shadow-lg shadow-slate-300/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-200/60"
        >
          <div class="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-cyan-50"></div>

          <div class="relative">
            <div class="mb-5 flex items-start justify-between gap-3">
              <div>
                <p class="text-sm font-semibold text-slate-500">
                  User Aktif
                </p>

                <h3 class="mt-2 text-3xl font-extrabold text-slate-800">
                  {{ user }}
                </h3>

                <p class="mt-1 text-xs text-slate-400">
                  Klik untuk melihat detail login
                </p>
              </div>

              <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-600 ring-1 ring-cyan-200">
                <i class="fa fa-users"></i>
              </div>
            </div>

            <div class="mb-4 flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2">
              <span class="text-xs font-semibold text-slate-500">
                Status Sistem
              </span>

              <span class="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
                Online
              </span>
            </div>

            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-400">Akses</span>
                <span class="font-semibold text-slate-700">
                  Dashboard
                </span>
              </div>

              <div class="flex justify-between">
                <span class="text-slate-400">Session</span>
                <span class="font-semibold text-cyan-600">
                  Aktif
                </span>
              </div>
            </div>

            <div class="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <p class="text-xs leading-relaxed text-slate-500">
                Monitoring pengguna yang sedang mengakses sistem berdasarkan aktivitas terakhir.
              </p>
            </div>
          </div>
        </div>

      </div>

      <!-- CHART DAN TABLE -->
    <div class="mt-8 space-y-6">

        <!-- TABLE DEBIT KREDIT -->
        <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-300/40">
          <div class="border-b border-slate-200 bg-slate-50 p-5">
            <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h4 class="flex items-center gap-2 text-lg font-bold text-slate-800">
                  📈 Uang Masuk dan Keluar Bulan Ini
                </h4>
                <p class="mt-1 text-sm text-slate-500">
                  Ringkasan transaksi debit dan kredit bulan berjalan
                </p>
              </div>

              <div class="flex items-center gap-2">
                <span class="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {{ debitkredit.length }} Transaksi
                </span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-3 p-5 md:grid-cols-3">
            <div class="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
              <p class="text-xs font-bold uppercase tracking-wide text-emerald-700">
                Total Debit
              </p>
              <p class="mt-1 text-lg font-extrabold text-emerald-700">
                {{ formatRupiah(totalDebit) }}
              </p>
            </div>

            <div class="rounded-2xl border border-red-100 bg-red-50 p-4">
              <p class="text-xs font-bold uppercase tracking-wide text-red-700">
                Total Kredit
              </p>
              <p class="mt-1 text-lg font-extrabold text-red-700">
                {{ formatRupiah(totalKredit) }}
              </p>
            </div>

            <div class="rounded-2xl border border-blue-100 bg-blue-50 p-4">
              <p class="text-xs font-bold uppercase tracking-wide text-blue-700">
                Selisih
              </p>
              <p
                class="mt-1 text-lg font-extrabold"
                :class="totalDebit - totalKredit >= 0 ? 'text-blue-700' : 'text-red-700'"
              >
                {{ formatRupiah(totalDebit - totalKredit) }}
              </p>
            </div>
          </div>

          <div class="px-5 pb-5">
            <div class="max-h-[420px] overflow-auto rounded-2xl border border-slate-200 bg-white">
              <table class="w-full min-w-[900px] text-sm">
                <thead class="sticky top-0 z-10 bg-slate-100 text-slate-700 shadow-sm">
                  <tr>
                    <th class="p-3 text-center text-xs font-bold uppercase tracking-wide">Tanggal</th>
                    <th class="p-3 text-lecenterft text-xs font-bold uppercase tracking-wide">Nama</th>
                    <th class="p-3 text-center text-xs font-bold uppercase tracking-wide">Rekening</th>
                    <th class="p-3 text-center text-xs font-bold uppercase tracking-wide">No Bukti</th>
                    <th class="p-3 text-center text-xs font-bold uppercase tracking-wide">Debit</th>
                    <th class="p-3 text-center text-xs font-bold uppercase tracking-wide">Kredit</th>
                    <th class="p-3 text-center text-xs font-bold uppercase tracking-wide">Keterangan</th>
                  </tr>
                </thead>

                <tbody class="divide-y divide-slate-100">
                  <tr
                    v-for="(row, i) in debitkredit"
                    :key="i"
                    class="transition"
                    :class="[
                      i % 2 === 0 ? 'bg-white' : 'bg-slate-50',
                      'hover:bg-emerald-50'
                    ]"
                  >
                    <td class="p-3 text-xs text-slate-600">
                      {{ formatTanggal(row.Tanggal) }}
                    </td>

                    <td class="p-3 text-xs font-semibold text-slate-800">
                      {{ row.Nama }}
                    </td>

                    <td class="p-3 text-xs text-slate-600">
                      {{ row.Rekening }}
                    </td>

                    <td class="p-3 text-xs text-slate-600">
                      {{ row.NoBukti }}
                    </td>

                    <td class="p-3 text-right">
                      <span
                        v-if="Number(row.debit) > 0"
                        class="font-bold text-emerald-600"
                      >
                        {{ formatRupiah(row.debit) }}
                      </span>

                      <span v-else class="text-slate-300">-</span>
                    </td>

                    <td class="p-3 text-right">
                      <span
                        v-if="Number(row.kredit) > 0"
                        class="inline-flex min-w-[120px] justify-end font-bold text-red-600"
                      >
                        {{ formatRupiah(row.kredit) }}
                      </span>

                      <span v-else class="text-slate-300">-</span>
                    </td>

                    <td class="p-3 text-xs text-slate-600">
                      {{ row.Keterangan || '-' }}
                    </td>
                  </tr>

                  <tr v-if="debitkredit.length === 0">
                    <td colspan="7" class="p-10 text-center">
                      <div class="mb-2 text-4xl text-slate-400">📭</div>
                      <p class="font-semibold text-slate-700">
                        Belum ada transaksi
                      </p>
                      <p class="mt-1 text-sm text-slate-400">
                        Data uang masuk dan keluar akan tampil di sini.
                      </p>
                    </td>
                  </tr>
                </tbody>

                <tfoot class="sticky bottom-0 bg-white shadow-[0_-4px_12px_rgba(15,23,42,0.08)]">
                  <tr>
                    <td colspan="4" class="p-3 text-right font-bold text-slate-700">
                      Total
                    </td>

                    <td class="bg-emerald-50 p-3 text-right font-bold text-emerald-700">
                      {{ formatRupiah(totalDebit) }}
                    </td>

                    <td class="bg-red-50 p-3 text-right font-bold text-red-600">
                      {{ formatRupiah(totalKredit) }}
                    </td>

                    <td class="p-3"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        <!-- CHART HUTANG -->
       <!-- MUTASI HUTANG & PIUTANG -->
      <div class="grid grid-cols-1 gap-5 xl:grid-cols-2">

<!-- CHART HUTANG -->
<div class="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-300/40">

  <div class="border-b border-slate-100 bg-gradient-to-r from-red-50 to-white p-5">
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h4 class="flex items-center gap-2 text-lg font-extrabold text-slate-800">
          <span class="flex h-9 w-9 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <i class="fa fa-circle-notch"></i>
          </span>
          Mutasi Hutang Supplier
        </h4>

        <p class="mt-1 text-sm font-medium text-slate-500">
          Komposisi hutang supplier terbesar, termasuk kategori lainnya.
        </p>
      </div>

      <div class="rounded-2xl border border-red-100 bg-red-50 px-4 py-2 text-right">
        <p class="text-[11px] font-bold uppercase tracking-wide text-red-500">
          Total Hutang
        </p>
        <p class="text-sm font-extrabold text-red-700">
          {{ formatRupiah(hutangTotal) }}
        </p>
      </div>
    </div>
  </div>

  <div
    v-if="loadingHutang"
    class="absolute inset-0 z-50 flex items-center justify-center rounded-3xl bg-white/75 backdrop-blur-sm"
  >
    <div class="flex flex-col items-center">
      <div class="loader mb-2"></div>
      <span class="text-sm text-slate-500">Loading data...</span>
    </div>
  </div>

  <div class="p-5">

    <!-- DONUT -->
    <div class="chart-card">
      <div class="chart-wrapper">
        <div id="chartHutang" class="h-[430px] w-full"></div>
      </div>
    </div>

    <!-- LEGEND CUSTOM BAWAH -->
    <div class="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

      <div class="border-b border-slate-100 bg-slate-50 px-4 py-3">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h5 class="text-sm font-extrabold text-slate-800">
              Rincian Komposisi Hutang
            </h5>

            <p class="mt-0.5 text-xs font-medium text-slate-500">
              Legend dibuat dalam bentuk tabel agar lebih mudah dibaca.
            </p>
          </div>

          <span class="rounded-full border border-red-100 bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
            {{ hutangLegendList.length }} Grup
          </span>
        </div>
      </div>

      <div class="max-h-[300px] overflow-auto">
        <table class="w-full min-w-[680px] text-sm">

          <thead class="sticky top-0 z-10 bg-slate-100 text-slate-700">
            <tr>
              <th class="w-[60px] p-3 text-center text-xs font-black uppercase">
                No
              </th>

              <th class="p-3 text-left text-xs font-black uppercase">
                Supplier / Grup
              </th>

              <th class="p-3 text-right text-xs font-black uppercase">
                Saldo Hutang
              </th>

              <th class="p-3 text-right text-xs font-black uppercase">
                Persentase
              </th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100">
            <tr
              v-for="(row, i) in hutangLegendList"
              :key="row.nama"
              class="transition hover:bg-red-50/60"
              :class="i % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'"
            >
              <td class="p-3 text-center">
                <span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-black text-slate-600">
                  {{ i + 1 }}
                </span>
              </td>

              <td class="p-3">
                <div class="flex min-w-0 items-center gap-3">
                  <span
                    class="h-3.5 w-3.5 shrink-0 rounded-full shadow-sm"
                    :style="{ backgroundColor: row.color }"
                  ></span>

                  <div class="min-w-0">
                    <p class="truncate font-extrabold text-slate-800">
                      {{ row.nama }}
                    </p>

                    <p class="mt-0.5 text-[11px] font-semibold text-slate-400">
                      {{ row.jumlahSupplier }} supplier
                    </p>
                  </div>
                </div>
              </td>

              <td class="p-3 text-right font-extrabold text-red-700">
                {{ formatRupiah(row.total) }}
              </td>

              <td class="p-3 text-right font-bold text-slate-600">
                {{
                  totalHutangLegend
                    ? ((Number(row.total || 0) / totalHutangLegend) * 100).toFixed(2)
                    : 0
                }}%
              </td>
            </tr>

            <tr v-if="hutangLegendList.length === 0">
              <td colspan="4" class="p-10 text-center">
                <div class="mb-2 text-4xl text-slate-300">
                  📭
                </div>

                <p class="font-bold text-slate-700">
                  Data hutang belum tersedia
                </p>

                <p class="mt-1 text-sm text-slate-400">
                  Rincian komposisi hutang akan tampil setelah data tersedia.
                </p>
              </td>
            </tr>
          </tbody>

          <tfoot class="sticky bottom-0 bg-slate-900 text-white">
            <tr>
              <td colspan="2" class="p-3 text-right font-black">
                TOTAL
              </td>

              <td class="p-3 text-right font-black text-red-300">
                {{ formatRupiah(totalHutangLegend) }}
              </td>

              <td class="p-3 text-right font-black">
                100%
              </td>
            </tr>
          </tfoot>

        </table>
      </div>

    </div>

  </div>
</div>

        <!-- CHART PIUTANG -->
<!-- CHART PIUTANG -->
<div class="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-300/40">

  <div class="border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white p-5">
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h4 class="flex items-center gap-2 text-lg font-extrabold text-slate-800">
          <span class="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <i class="fa fa-circle-notch"></i>
          </span>
          Mutasi Piutang Customer
        </h4>

        <p class="mt-1 text-sm font-medium text-slate-500">
          Donut bersarang dan ranking customer berdasarkan saldo piutang terbesar.
        </p>
      </div>

      <div class="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-2 text-right">
        <p class="text-[11px] font-bold uppercase tracking-wide text-blue-500">
          Total Piutang
        </p>
        <p class="text-sm font-extrabold text-blue-700">
          {{ formatRupiah(piutangTotal) }}
        </p>
      </div>
    </div>
  </div>

  <div
    v-if="loadingPiutang"
    class="absolute inset-0 z-50 flex items-center justify-center rounded-3xl bg-white/75 backdrop-blur-sm"
  >
    <div class="flex flex-col items-center">
      <div class="loader mb-2"></div>
      <span class="text-sm text-slate-500">Loading data...</span>
    </div>
  </div>

  <div class="grid grid-cols-1 gap-5 p-5 xl:grid-cols-2">

    <!-- DONUT BERSARANG -->
    <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div class="border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white p-4">
        <h4 class="text-sm font-extrabold text-slate-800">
          Donut Bersarang
        </h4>

        <p class="mt-1 text-xs font-medium text-slate-500">
          Ring luar menunjukkan customer dengan nilai piutang lebih besar.
        </p>
      </div>

      <div class="chart-card">
        <div class="chart-wrapper">
          <div id="chartPiutang" class="h-[520px] w-full"></div>
        </div>
      </div>
    </div>

    <!-- RANKING CARD -->
    <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

      <div class="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white p-4">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h4 class="text-sm font-extrabold text-slate-800">
              Ranking Piutang Customer
            </h4>

            <p class="mt-1 text-xs font-medium text-slate-500">
              Daftar customer dengan saldo piutang terbesar.
            </p>
          </div>

          <span class="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            Top {{ piutangRankingTop8.length }}
          </span>
        </div>
      </div>

      <div class="max-h-[520px] space-y-3 overflow-auto p-4">

        <div
          v-for="(row, i) in piutangRankingTop8"
          :key="row.nama"
          class="group rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/40 hover:shadow-md"
          @click="showModalPiutang = true"
        >
          <div class="flex items-start justify-between gap-4">

            <div class="flex min-w-0 items-start gap-3">
              <span
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-xs font-black text-white shadow-sm"
                :class="i === 0
                  ? 'bg-red-500'
                  : i === 1
                    ? 'bg-orange-500'
                    : i === 2
                      ? 'bg-amber-500'
                      : 'bg-blue-600'"
              >
                #{{ i + 1 }}
              </span>

              <div class="min-w-0">
                <h5 class="truncate text-sm font-extrabold text-slate-800">
                  {{ row.nama }}
                </h5>

                <p class="mt-1 text-xs font-semibold text-slate-400">
                  Kontribusi:
                  {{
                    totalPiutangTop8
                      ? ((Number(row.total || 0) / totalPiutangTop8) * 100).toFixed(2)
                      : 0
                  }}%
                </p>
              </div>
            </div>

            <div class="shrink-0 text-right">
              <p class="text-sm font-black text-blue-700">
                {{ formatRupiah(row.total, true) }}
              </p>

              <p class="mt-1 text-[11px] font-bold text-slate-400">
                {{ formatRupiah(row.total) }}
              </p>
            </div>

          </div>

          <div class="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              class="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-700"
              :style="{
                width: `${
                  totalPiutangTop8
                    ? Math.min((Number(row.total || 0) / totalPiutangTop8) * 100, 100)
                    : 0
                }%`
              }"
            ></div>
          </div>
        </div>

        <div
          v-if="piutangRankingTop8.length === 0"
          class="rounded-2xl border border-dashed border-slate-200 p-10 text-center"
        >
          <div class="mb-2 text-4xl text-slate-300">
            📭
          </div>

          <p class="font-bold text-slate-700">
            Data piutang belum tersedia
          </p>

          <p class="mt-1 text-sm text-slate-400">
            Ranking customer akan tampil setelah data tersedia.
          </p>
        </div>

      </div>

    </div>

  </div>

</div>

      </div>
           
            <!-- CHART BARANG -->
      <div class="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-300/40">

        <div class="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white p-5">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            <div>
              <h4 class="flex items-center gap-2 text-lg font-extrabold text-slate-800">
                <span class="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                  <i class="fa fa-boxes-stacked"></i>
                </span>
                Top 20 Barang - {{ selectedJenisBarangLabel }}
              </h4>

              <p class="mt-1 text-sm font-medium text-slate-500">
                Nilai stok barang berdasarkan jenis mutasi yang dipilih
              </p>
            </div>

            <div class="flex flex-wrap gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-2">
              <label
                v-for="jenis in jenisBarangOptions"
                :key="jenis.value"
                class="cursor-pointer rounded-xl px-4 py-2 text-xs font-extrabold transition-all duration-200"
                :class="selectedJenisBarang === jenis.value
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-100'
                  : 'bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-700'"
              >
                <input
                  v-model="selectedJenisBarang"
                  type="radio"
                  :value="jenis.value"
                  class="hidden"
                  @change="getmutasibarang"
                />

                {{ jenis.label }}
              </label>
            </div>

          </div>
        </div>

        <div class="grid grid-cols-1 gap-3 border-b border-slate-100 bg-slate-50 p-5 md:grid-cols-2">
          <div class="rounded-2xl border border-slate-200 bg-white p-4">
            <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
              Total Qty/Stok
            </p>
            <p class="mt-1 text-xl font-extrabold text-slate-800">
              {{ barangTotal }}
            </p>
          </div>

          <div class="rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
            <p class="text-xs font-bold uppercase tracking-wide text-indigo-600">
              Total Nilai Rupiah
            </p>
            <p class="mt-1 text-xl font-extrabold text-indigo-700">
              {{ formatRupiah(barangTotalRp) }}
            </p>
          </div>
        </div>

        <div
          v-if="loadingBarang"
          class="absolute inset-0 z-50 flex items-center justify-center rounded-3xl bg-white/75 backdrop-blur-sm"
        >
          <div class="flex flex-col items-center">
            <div class="loader mb-2"></div>
            <span class="text-sm text-slate-500">Loading data...</span>
          </div>
        </div>

        <div class="p-5">
   <!-- AREA DONUT + TABEL 50:50 -->
              <div class="grid grid-cols-1 gap-5 p-5 xl:grid-cols-2">

                <!-- DONUT CHART 50% -->
                <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                  <div class="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white p-4">
                    <h4 class="text-sm font-extrabold text-slate-800">
                      Grafik Mutasi Barang
                    </h4>

                    <p class="mt-1 text-xs font-medium text-slate-500">
                      Komposisi nilai rupiah stok berdasarkan barang.
                    </p>
                  </div>

                  <div class="chart-card">
                    <div class="chart-wrapper">
                      <div id="chartBarang" class="h-[520px] w-full"></div>
                    </div>
                  </div>
                </div>

                <!-- TABEL DETAIL 50% -->
                <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

                  <div class="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white p-4">
                    <div class="flex items-center justify-between gap-3">
                      <div>
                        <h4 class="text-sm font-extrabold text-slate-800">
                          Detail Mutasi Barang
                        </h4>

                        <p class="mt-1 text-xs font-medium text-slate-500">
                          QTY Beli, QTY Pakai, QTY SO, stok, dan nilai rupiah per barang.
                        </p>
                      </div>

                      <span class="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                        {{ barangTableTop20.length }} Barang
                      </span>
                    </div>
                  </div>

                  <div class="max-h-[520px] overflow-auto">
                    <table class="w-full min-w-[760px] text-sm">

                      <thead class="sticky top-0 z-10 bg-slate-100 text-slate-700 shadow-sm">
                        <tr>
                          <th class="w-[55px] p-3 text-center text-xs font-black uppercase">
                            No
                          </th>

                          <th class="p-3 text-left text-xs font-black uppercase">
                            Nama Barang
                          </th>

                          <th class="p-3 text-right text-xs font-black uppercase">
                            QTY Beli
                          </th>

                          <th class="p-3 text-right text-xs font-black uppercase">
                            QTY Pakai
                          </th>

                          <th class="p-3 text-right text-xs font-black uppercase">
                            QTY SO
                          </th>

                          <th class="p-3 text-right text-xs font-black uppercase">
                            Stok
                          </th>

                          <th class="p-3 text-right text-xs font-black uppercase">
                            Nilai Rp
                          </th>
                        </tr>
                      </thead>

                      <tbody class="divide-y divide-slate-100">
                        <tr
                          v-for="(row, i) in barangTableTop20"
                          :key="row.nama"
                          class="transition hover:bg-indigo-50/60"
                          :class="i % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'"
                        >
                          <td class="p-3 text-center">
                            <span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-black text-slate-600">
                              {{ i + 1 }}
                            </span>
                          </td>

                          <td class="p-3">
                            <div class="max-w-[210px] truncate font-extrabold text-slate-800">
                              {{ row.nama }}
                            </div>

                            <div class="mt-0.5 text-[11px] font-semibold text-slate-400">
                              {{ selectedJenisBarangLabel }}
                            </div>
                          </td>

                          <td class="p-3 text-right font-bold text-emerald-700">
                            {{ formatNumber(row.qtyBeli) }}
                          </td>

                          <td class="p-3 text-right font-bold text-orange-600">
                            {{ formatNumber(row.qtyPakai) }}
                          </td>

                          <td class="p-3 text-right font-bold text-blue-700">
                            {{ formatNumber(row.qtySo) }}
                          </td>

                          <td class="p-3 text-right font-extrabold text-slate-700">
                            {{ formatNumber(row.total) }}
                          </td>

                          <td class="p-3 text-right font-extrabold text-indigo-700">
                            {{ formatRupiah(row.totalRp) }}
                          </td>
                        </tr>
                      </tbody>

                      <tfoot class="sticky bottom-0 bg-slate-900 text-white shadow-[0_-4px_12px_rgba(15,23,42,0.18)]">
                        <tr>
                          <td colspan="2" class="p-3 text-right font-black">
                            TOTAL TOP 20
                          </td>

                          <td class="p-3 text-right font-black text-emerald-300">
                            {{ formatNumber(barangTableTop20.reduce((sum, i) => sum + Number(i.qtyBeli || 0), 0)) }}
                          </td>

                          <td class="p-3 text-right font-black text-orange-300">
                            {{ formatNumber(barangTableTop20.reduce((sum, i) => sum + Number(i.qtyPakai || 0), 0)) }}
                          </td>

                          <td class="p-3 text-right font-black text-blue-300">
                            {{ formatNumber(barangTableTop20.reduce((sum, i) => sum + Number(i.qtySo || 0), 0)) }}
                          </td>

                          <td class="p-3 text-right font-black">
                            {{ formatNumber(barangTableTop20.reduce((sum, i) => sum + Number(i.total || 0), 0)) }}
                          </td>

                          <td class="p-3 text-right font-black text-indigo-300">
                            {{ formatRupiah(barangTableTop20.reduce((sum, i) => sum + Number(i.totalRp || 0), 0)) }}
                          </td>
                        </tr>
                      </tfoot>

                    </table>
                  </div>

                </div>

              </div>
        </div>
      </div>


      </div>


      
      <!-- MODAL HUTANG -->
      <Transition name="modal-pro">
        <div
          v-if="showModalHutang"
          @click.self="showModalHutang = false"
          class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
        >
          <div class="modal-panel flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-800 shadow-2xl shadow-slate-500/40">
            <div class="relative overflow-hidden border-b border-red-100 bg-gradient-to-r from-red-600 via-rose-500 to-orange-400 p-5 text-white">
              <div class="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/15"></div>

              <div class="relative flex items-start justify-between gap-4">
                <div class="flex items-start gap-3">
                  <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl">
                    📋
                  </div>

                  <div>
                    <h4 class="text-lg font-extrabold">
                      Daftar Hutang Supplier
                    </h4>
                    <p class="mt-1 text-sm text-red-50">
                      Ringkasan saldo hutang berdasarkan supplier
                    </p>
                  </div>
                </div>

                <button
                  @click="showModalHutang = false"
                  class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
                >
                  ✕
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
              <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Total Supplier
                </p>
                <p class="mt-1 text-2xl font-extrabold text-slate-800">
                  {{ hutangFiltered.length }}
                </p>
              </div>

              <div class="rounded-2xl border border-red-100 bg-red-50 p-4 shadow-sm">
                <p class="text-xs font-bold uppercase tracking-wide text-red-600">
                  Total Hutang
                </p>
                <p class="mt-1 text-2xl font-extrabold text-red-700">
                  {{ formatRupiah(hutangTotal) }}
                </p>
              </div>
            </div>

            <div class="flex-1 overflow-hidden p-4">
              <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div class="max-h-[52vh] overflow-auto">
                  <table class="w-full min-w-[640px] text-sm">
                    <thead class="sticky top-0 z-10 bg-slate-100 text-slate-700 shadow-sm">
                      <tr>
                        <th class="w-[70px] p-3 text-left text-xs font-extrabold uppercase tracking-wide">No</th>
                        <th class="p-3 text-left text-xs font-extrabold uppercase tracking-wide">Supplier</th>
                        <th class="p-3 text-right text-xs font-extrabold uppercase tracking-wide">Saldo Akhir</th>
                      </tr>
                    </thead>

                    <tbody class="divide-y divide-slate-100">
                      <tr
                        v-for="(row, i) in hutangFiltered"
                        :key="i"
                        class="modal-row transition hover:bg-red-50"
                        :style="{ animationDelay: `${i * 35}ms` }"
                      >
                        <td class="p-3">
                          <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                            {{ i + 1 }}
                          </span>
                        </td>

                        <td class="p-3">
                          <div class="flex items-center gap-3">
            

                            <div>
                              <div class="font-bold text-slate-800">
                                {{ row.nama }}
                              </div>
                              <div class="text-xs text-slate-400">
                                Supplier #{{ i + 1 }}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td class="p-3 text-right">
                          <span class=" justify-end font-extrabold text-red-700">
                            {{ formatRupiah(row.total) }}
                          </span>
                        </td>
                      </tr>

                      <tr v-if="hutangFiltered.length === 0">
                        <td colspan="3" class="p-10 text-center">
                          <div class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl">
                            📭
                          </div>
                          <p class="font-bold text-slate-700">
                            Tidak ada data hutang
                          </p>
                          <p class="mt-1 text-sm text-slate-400">
                            Data supplier akan tampil di sini.
                          </p>
                        </td>
                      </tr>
                    </tbody>

                    <tfoot class="sticky bottom-0 z-10 bg-slate-900 text-white">
                      <tr>
                        <td colspan="2" class="p-3 text-right font-extrabold">
                          TOTAL HUTANG
                        </td>
                        <td class="p-3 text-right text-lg font-extrabold text-red-300">
                          {{ formatRupiah(hutangTotal) }}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-4">
              <p class="text-xs text-slate-500">
                Klik area luar modal untuk menutup.
              </p>

              <button
                @click="showModalHutang = false"
                class="rounded-xl bg-red-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-600"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- MODAL PIUTANG -->
      <Transition name="modal-pro">
        <div
          v-if="showModalPiutang"
          @click.self="showModalPiutang = false"
          class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
        >
          <div class="modal-panel flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-800 shadow-2xl shadow-slate-500/40">
            <div class="relative overflow-hidden border-b border-blue-100 bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 p-5 text-white">
              <div class="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/15"></div>

              <div class="relative flex items-start justify-between gap-4">
                <div class="flex items-start gap-3">
                  <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl">
                    👥
                  </div>

                  <div>
                    <h4 class="text-lg font-extrabold">
                      Daftar Piutang Customer
                    </h4>
                    <p class="mt-1 text-sm text-blue-50">
                      Ringkasan saldo piutang berdasarkan customer
                    </p>
                  </div>
                </div>

                <button
                  @click="showModalPiutang = false"
                  class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
                >
                  ✕
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
              <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Total Customer
                </p>
                <p class="mt-1 text-2xl font-extrabold text-slate-800">
                  {{ piutangFiltered.length }}
                </p>
              </div>

              <div class="rounded-2xl border border-blue-100 bg-blue-50 p-4 shadow-sm">
                <p class="text-xs font-bold uppercase tracking-wide text-blue-600">
                  Total Piutang
                </p>
                <p class="mt-1 text-2xl font-extrabold text-blue-700">
                  {{ formatRupiah(piutangTotal) }}
                </p>
              </div>
            </div>

            <div class="flex-1 overflow-hidden p-4">
              <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div class="max-h-[52vh] overflow-auto">
                  <table class="w-full min-w-[640px] text-sm">
                    <thead class="sticky top-0 z-10 bg-slate-100 text-slate-700 shadow-sm">
                      <tr>
                        <th class="w-[70px] p-3 text-left text-xs font-extrabold uppercase tracking-wide">No</th>
                        <th class="p-3 text-left text-xs font-extrabold uppercase tracking-wide">Customer</th>
                        <th class="p-3 text-right text-xs font-extrabold uppercase tracking-wide">Saldo Akhir</th>
                      </tr>
                    </thead>

                    <tbody class="divide-y divide-slate-100">
                      <tr
                        v-for="(row, i) in piutangFiltered"
                        :key="i"
                        class="modal-row transition hover:bg-blue-50"
                        :style="{ animationDelay: `${i * 35}ms` }"
                      >
                        <td class="p-3">
                          <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                            {{ i + 1 }}
                          </span>
                        </td>

                        <td class="p-3">
                          <div class="flex items-center gap-3">
   

                            <div>
                              <div class="font-bold text-slate-800">
                                {{ row.nama }}
                              </div>
                              <div class="text-xs text-slate-400">
                                Customer #{{ i + 1 }}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td class="p-3 text-right">
                          <span class="inline-flex min-w-[140px] justify-end   font-extrabold text-blue-700">
                            {{ formatRupiah(row.total) }}
                          </span>
                        </td>
                      </tr>

                      <tr v-if="piutangFiltered.length === 0">
                        <td colspan="3" class="p-10 text-center">
                          <div class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl">
                            📭
                          </div>
                          <p class="font-bold text-slate-700">
                            Tidak ada data piutang
                          </p>
                          <p class="mt-1 text-sm text-slate-400">
                            Data customer akan tampil di sini.
                          </p>
                        </td>
                      </tr>
                    </tbody>

                    <tfoot class="sticky bottom-0 z-10 bg-slate-900 text-white">
                      <tr>
                        <td colspan="2" class="p-3 text-right font-extrabold">
                          TOTAL PIUTANG
                        </td>
                        <td class="p-3 text-right text-lg font-extrabold text-blue-300">
                          {{ formatRupiah(piutangTotal) }}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-4">
              <p class="text-xs text-slate-500">
                Klik area luar modal untuk menutup.
              </p>

              <button
                @click="showModalPiutang = false"
                class="rounded-xl bg-blue-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-600"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- MODAL KAS MASUK -->
      <Transition name="modal-pro">
        <div
          v-if="showModalKasMasuk"
          @click.self="showModalKasMasuk = false"
          class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
        >
          <div class="modal-panel flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-800 shadow-2xl shadow-slate-500/40">
            <div class="relative overflow-hidden bg-gradient-to-r from-emerald-600 via-green-500 to-lime-400 p-6 text-white">
              <div class="absolute right-0 top-0 h-32 w-32 translate-x-10 -translate-y-10 rounded-full bg-white/15"></div>

              <div class="relative flex items-start justify-between gap-4">
                <div>
                  <p class="text-sm font-medium uppercase tracking-wider text-green-50">
                    Laporan Keuangan
                  </p>

                  <h4 class="mt-1 text-2xl font-bold">
                    Detail Kas Masuk
                  </h4>

                  <p class="mt-1 text-sm text-green-50">
                    Periode:
                    <span class="font-semibold">
                      {{ selectedBulanKasMasuk === 'bulanIni' ? 'Bulan Ini' : 'Bulan Lalu' }}
                    </span>
                  </p>
                </div>

                <button
                  @click="showModalKasMasuk = false"
                  class="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:rotate-90 hover:bg-white/25"
                >
                  ✕
                </button>
              </div>
            </div>

            <div class="grid gap-4 border-b border-slate-200 bg-slate-50 p-5 md:grid-cols-3">
              <div class="rounded-2xl border border-slate-200 bg-white p-4">
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Transaksi
                </p>
                <p class="mt-2 text-2xl font-bold text-slate-800">
                  {{ kasMasukList.length }}
                </p>
              </div>

              <div class="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                <p class="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Total Kas Masuk
                </p>
                <p class="mt-2 text-2xl font-bold text-emerald-700">
                  {{ formatRupiah(totalKasMasuk) }}
                </p>
              </div>

              <div class="rounded-2xl border border-slate-200 bg-white p-4">
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </p>
                <p class="mt-2 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">
                  Data Tersedia
                </p>
              </div>
            </div>

            <div class="flex-1 overflow-auto bg-slate-50 p-5">
              <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table class="w-full min-w-[900px] text-sm">
                  <thead class="sticky top-0 z-10 bg-slate-100 text-slate-700">
                    <tr>
                      <th class="px-4 py-3 text-left font-bold">No</th>
                      <th class="px-4 py-3 text-left font-bold" style="width: 120px;">Tanggal</th>
                      <th class="px-4 py-3 text-left font-bold">Nama</th>
                      <th class="px-4 py-3 text-left font-bold">No Bukti</th>
                      <th class="px-4 py-3 text-right font-bold">Debit</th>
                      <th class="px-4 py-3 text-left font-bold">Keterangan</th>
                    </tr>
                  </thead>

                  <tbody v-if="kasMasukList.length" class="divide-y divide-slate-100">
                    <tr
                      v-for="(item, i) in kasMasukList"
                      :key="i"
                      class="transition hover:bg-emerald-50"
                    >
                      <td class="px-4 py-3 text-slate-500">{{ i + 1 }}</td>
                      <td class="px-4 py-3 font-medium text-slate-700">{{ formatTanggal(item.Tanggal) }}</td>
                      <td class="px-4 py-3 font-semibold text-slate-800">{{ item.Nama }}</td>
                      <td class="px-4 py-3">
                        <span class="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                          {{ item.NoBukti }}
                        </span>
                      </td>
                      <td class="px-4 py-3 text-right font-bold text-emerald-700">
                        {{ formatRupiah(item.debit) }}
                      </td>
                      <td class="px-4 py-3 text-slate-600">{{ item.Keterangan || '-' }}</td>
                    </tr>
                  </tbody>

                  <tbody v-else>
                    <tr>
                      <td colspan="6" class="px-4 py-16 text-center">
                        <div class="mx-auto max-w-sm">
                          <div class="mb-3 text-4xl">📭</div>
                          <p class="font-semibold text-slate-700">
                            Data kas masuk belum tersedia
                          </p>
                          <p class="mt-1 text-sm text-slate-400">
                            Tidak ada transaksi kas masuk pada periode ini.
                          </p>
                        </div>
                      </td>
                    </tr>
                  </tbody>

                  <tfoot v-if="kasMasukList.length" class="bg-emerald-50">
                    <tr>
                      <td colspan="4" class="px-4 py-4 text-right font-bold text-slate-700">
                        Total
                      </td>
                      <td class="px-4 py-4 text-right text-lg font-extrabold text-emerald-700">
                        {{ formatRupiah(totalKasMasuk) }}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div class="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-4">
              <p class="text-sm text-slate-500">
                Menampilkan {{ kasMasukList.length }} data transaksi kas masuk
              </p>

              <button
                @click="showModalKasMasuk = false"
                class="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- MODAL KAS KELUAR -->
      <Transition name="modal-pro">
        <div
          v-if="showModalKasKeluar"
          @click.self="showModalKasKeluar = false"
          class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
        >
          <div class="modal-panel flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-800 shadow-2xl shadow-slate-500/40">
            <div class="relative overflow-hidden bg-gradient-to-r from-red-600 via-rose-500 to-orange-400 p-6 text-white">
              <div class="absolute right-0 top-0 h-32 w-32 translate-x-10 -translate-y-10 rounded-full bg-white/15"></div>

              <div class="relative flex items-start justify-between gap-4">
                <div>
                  <p class="text-sm font-medium uppercase tracking-wider text-red-50">
                    Laporan Keuangan
                  </p>

                  <h4 class="mt-1 text-2xl font-bold">
                    Detail Kas Keluar
                  </h4>

                  <p class="mt-1 text-sm text-red-50">
                    Periode:
                    <span class="font-semibold">
                      {{ selectedBulanKasKeluar === 'bulanIni' ? 'Bulan Ini' : 'Bulan Lalu' }}
                    </span>
                  </p>
                </div>

                <button
                  @click="showModalKasKeluar = false"
                  class="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:rotate-90 hover:bg-white/25"
                >
                  ✕
                </button>
              </div>
            </div>

            <div class="grid gap-4 border-b border-slate-200 bg-slate-50 p-5 md:grid-cols-3">
              <div class="rounded-2xl border border-slate-200 bg-white p-4">
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Transaksi
                </p>
                <p class="mt-2 text-2xl font-bold text-slate-800">
                  {{ kasKeluarList.length }}
                </p>
              </div>

              <div class="rounded-2xl border border-red-100 bg-red-50 p-4">
                <p class="text-xs font-semibold uppercase tracking-wide text-red-700">
                  Total Kas Keluar
                </p>
                <p class="mt-2 text-2xl font-bold text-red-700">
                  {{ formatRupiah(totalKasKeluar) }}
                </p>
              </div>

              <div class="rounded-2xl border border-slate-200 bg-white p-4">
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </p>
                <p class="mt-2 inline-flex rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
                  Data Tersedia
                </p>
              </div>
            </div>

            <div class="flex-1 overflow-auto bg-slate-50 p-5">
              <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table class="w-full min-w-[900px] text-sm">
                  <thead class="sticky top-0 z-10 bg-slate-100 text-slate-700">
                    <tr>
                      <th class="px-4 py-3 text-left font-bold">No</th>
                      <th class="px-4 py-3 text-left font-bold" style="width: 120px;">Tanggal</th>
                      <th class="px-4 py-3 text-left font-bold">Nama</th>
                      <th class="px-4 py-3 text-left font-bold">No Bukti</th>
                      <th class="px-4 py-3 text-right font-bold">Kredit</th>
                      <th class="px-4 py-3 text-left font-bold">Keterangan</th>
                    </tr>
                  </thead>

                  <tbody v-if="kasKeluarList.length" class="divide-y divide-slate-100">
                    <tr
                      v-for="(item, i) in kasKeluarList"
                      :key="i"
                      class="transition hover:bg-red-50"
                    >
                      <td class="px-4 py-3 text-slate-500">{{ i + 1 }}</td>
                      <td class="px-4 py-3 font-medium text-slate-700">{{ formatTanggal(item.Tanggal) }}</td>
                      <td class="px-4 py-3 font-semibold text-slate-800">{{ item.Nama }}</td>
                      <td class="px-4 py-3">
                        <span class="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                          {{ item.NoBukti }}
                        </span>
                      </td>
                      <td class="px-4 py-3 text-right font-bold text-red-700">
                        {{ formatRupiah(item.kredit) }}
                      </td>
                      <td class="px-4 py-3 text-slate-600">{{ item.Keterangan || '-' }}</td>
                    </tr>
                  </tbody>

                  <tbody v-else>
                    <tr>
                      <td colspan="6" class="px-4 py-16 text-center">
                        <div class="mx-auto max-w-sm">
                          <div class="mb-3 text-4xl">📭</div>
                          <p class="font-semibold text-slate-700">
                            Data kas keluar belum tersedia
                          </p>
                          <p class="mt-1 text-sm text-slate-400">
                            Tidak ada transaksi kas keluar pada periode ini.
                          </p>
                        </div>
                      </td>
                    </tr>
                  </tbody>

                  <tfoot v-if="kasKeluarList.length" class="bg-red-50">
                    <tr>
                      <td colspan="4" class="px-4 py-4 text-right font-bold text-slate-700">
                        Total
                      </td>
                      <td class="px-4 py-4 text-right text-lg font-extrabold text-red-700">
                        {{ formatRupiah(totalKasKeluar) }}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div class="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-4">
              <p class="text-sm text-slate-500">
                Menampilkan {{ kasKeluarList.length }} data transaksi kas keluar
              </p>

              <button
                @click="showModalKasKeluar = false"
                class="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-red-700"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- MODAL USER ONLINE -->
      <Transition name="modal-pro">
        <div
          v-if="showModalUserOnline"
          @click.self="showModalUserOnline = false"
          class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
        >
          <div class="modal-panel flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-800 shadow-2xl shadow-slate-500/40">

            <div class="relative overflow-hidden border-b border-cyan-100 bg-gradient-to-r from-slate-800 via-slate-700 to-cyan-600 p-6 text-white">
              <div class="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-cyan-300/20 blur-2xl"></div>

              <div class="relative flex items-start justify-between gap-4">
                <div class="flex items-start gap-4">
                  <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-2xl text-white ring-1 ring-white/20">
                    <i class="fa fa-users"></i>
                  </div>

                  <div>
                    <p class="text-sm font-semibold uppercase tracking-wider text-cyan-100">
                      Monitoring User
                    </p>

                    <h4 class="mt-1 text-2xl font-extrabold tracking-tight text-white">
                      User Login / Aktivitas User
                    </h4>

                    <p class="mt-1 text-sm text-slate-200">
                      Status online dihitung berdasarkan aktivitas terakhir dalam 20 menit.
                    </p>
                  </div>
                </div>

                <button
                  @click="showModalUserOnline = false"
                  class="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:rotate-90 hover:bg-white/20"
                >
                  ✕
                </button>
              </div>
            </div>

            <div class="grid gap-4 border-b border-slate-200 bg-slate-50 p-5 md:grid-cols-3">
              <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Total User
                </p>

                <p class="mt-2 text-3xl font-extrabold text-slate-800">
                  {{ usersOnlineStatus.length }}
                </p>
              </div>

              <div class="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 shadow-sm">
                <p class="text-xs font-bold uppercase tracking-wide text-emerald-700">
                  Sedang Online
                </p>

                <p class="mt-2 text-3xl font-extrabold text-emerald-700">
                  {{ totalOnline }}
                </p>
              </div>

              <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Offline
                </p>

                <p class="mt-2 text-3xl font-extrabold text-slate-700">
                  {{ totalOffline }}
                </p>
              </div>
            </div>

            <div class="flex-1 overflow-auto bg-slate-50 p-5">
              <div v-if="loadingUserOnline" class="flex justify-center py-16">
                <div class="text-center">
                  <div class="mx-auto mb-3 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-500"></div>

                  <p class="text-sm font-medium text-slate-500">
                    Memuat data user...
                  </p>
                </div>
              </div>

              <div
                v-else
                class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg"
              >
                <table class="w-full min-w-[900px] text-sm">
                  <thead class="sticky top-0 z-10 bg-slate-100 text-slate-700">
                    <tr>
                      <th class="px-4 py-3 text-left text-xs font-extrabold uppercase tracking-wide">No</th>
                      <th class="px-4 py-3 text-left text-xs font-extrabold uppercase tracking-wide">Username</th>
                      <th class="px-4 py-3 text-left text-xs font-extrabold uppercase tracking-wide">Role</th>
                      <th class="px-4 py-3 text-left text-xs font-extrabold uppercase tracking-wide">Status</th>
                      <th class="px-4 py-3 text-left text-xs font-extrabold uppercase tracking-wide">Login Terakhir</th>
                      <th class="px-4 py-3 text-left text-xs font-extrabold uppercase tracking-wide">Aktivitas Terakhir</th>
                      <th class="px-4 py-3 text-left text-xs font-extrabold uppercase tracking-wide">Logout Terakhir</th>
                    </tr>
                  </thead>

                  <tbody v-if="usersOnlineStatus.length" class="divide-y divide-slate-100">
                    <tr
                      v-for="(u, index) in usersOnlineStatus"
                      :key="u.id || index"
                      class="transition hover:bg-cyan-50"
                    >
                      <td class="px-4 py-3 text-slate-500">
                        {{ index + 1 }}
                      </td>

                      <td class="px-4 py-3">
                        <div class="flex items-center gap-3">
                          <div
                            class="flex h-10 w-10 items-center justify-center rounded-xl font-extrabold"
                            :class="u.status === 'Online'
                              ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200'
                              : 'bg-slate-100 text-slate-500 ring-1 ring-slate-200'"
                          >
                            {{ u.username?.charAt(0)?.toUpperCase() || '-' }}
                          </div>

                          <div>
                            <div class="font-bold text-slate-800">
                              {{ u.username }}
                            </div>

                            <div class="text-xs text-slate-400">
                              User ID: {{ u.id || '-' }}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td class="px-4 py-3">
                        <span class="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
                          {{ u.role || '-' }}
                        </span>
                      </td>

                      <td class="px-4 py-3">
                        <span
                          v-if="u.status === 'Online'"
                          class="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700"
                        >
                          <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
                          Online
                        </span>

                        <span
                          v-else
                          class="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500"
                        >
                          <span class="h-2 w-2 rounded-full bg-slate-400"></span>
                          Offline
                        </span>
                      </td>

                      <td class="px-4 py-3 text-slate-600">
                        {{ formatTanggalLengkap(u.last_login) }}
                      </td>

                      <td class="px-4 py-3">
                        <div class="font-semibold text-slate-700">
                          {{ formatTanggalLengkap(u.last_activity) }}
                        </div>

                        <div class="text-xs text-cyan-600">
                          {{ waktuRelatif(u.last_activity) }}
                        </div>
                      </td>

                      <td class="px-4 py-3 text-slate-600">
                        {{ formatTanggalLengkap(u.last_logout) }}
                      </td>
                    </tr>
                  </tbody>

                  <tbody v-else>
                    <tr>
                      <td colspan="7" class="px-4 py-16 text-center">
                        <div class="mx-auto max-w-sm">
                          <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-3xl ring-1 ring-slate-200">
                            👥
                          </div>

                          <p class="font-bold text-slate-700">
                            Data user belum tersedia
                          </p>

                          <p class="mt-1 text-sm text-slate-400">
                            Belum ada data aktivitas user yang dapat ditampilkan.
                          </p>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-4">
              <p class="text-sm text-slate-500">
                Data diperbarui saat modal dibuka atau tombol refresh diklik.
              </p>

              <div class="flex gap-2">
                <button
                  @click="getUsersOnlineStatus"
                  class="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
                >
                  Refresh
                </button>

                <button
                  @click="showModalUserOnline = false"
                  class="rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-200 transition hover:bg-cyan-700"
                >
                  Tutup
                </button>
              </div>
            </div>

          </div>
        </div>
      </Transition>

    </div>
  </div>
</template>

<style scoped>
.modal-pro-enter-active,
.modal-pro-leave-active {
  transition: all 0.25s ease;
}

.modal-pro-enter-from,
.modal-pro-leave-to {
  opacity: 0;
}

.modal-pro-enter-from .modal-panel,
.modal-pro-leave-to .modal-panel {
  transform: scale(0.96) translateY(14px);
  opacity: 0;
}

.modal-panel {
  transition: all 0.25s ease;
}

.modal-row {
  animation: rowFade 0.35s ease both;
}

@keyframes rowFade {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.chart-card {
  border-radius: 1.25rem;
  border: 1px solid rgba(203, 213, 225, 0.9);
  background: #ffffff;
  box-shadow: 0 18px 45px rgba(148, 163, 184, 0.28);
}

.chart-wrapper {
  position: relative;
  min-height: 420px;
  padding: 16px;
}

.loader {
  width: 34px;
  height: 34px;
  border: 4px solid rgba(148, 163, 184, 0.35);
  border-top-color: #0891b2;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>