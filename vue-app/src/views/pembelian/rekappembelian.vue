<script setup>
import { ref, onMounted, computed } from 'vue'
import api from '@/services/api'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const rawData = ref([])
const loading = ref(false)

const bulanList = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
]

const getData = async () => {
  loading.value = true

  try {
    const res = await api.get('/api/pembelian')
    rawData.value = res.data
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

// PIVOT
const pivotData = computed(() => {
  const map = {}

  rawData.value.forEach(item => {
    const jenis = item.NamaPerkiraan || 'Tanpa Coa'
    const key = jenis + '|' + item.NamaSupplier  

    if (!map[key]) {
      map[key] = {
        Coa: jenis,
        NamaSupplier: item.NamaSupplier,
        Jan: 0,
        Feb: 0,
        Mar: 0,
        Apr: 0,
        May: 0,
        Jun: 0,
        Jul: 0,
        Aug: 0,
        Sep: 0,
        Oct: 0,
        Nov: 0,
        Dec: 0
      }
    }

map[key][item.Bulan] += Number(item.Total) || 0
  })

  return Object.values(map)
})

// GROUP BY JENIS
const groupedPivotData = computed(() => {
  const groups = {}

  pivotData.value.forEach(row => {
    const coa = row.Coa || 'Tanpa Coa'

    if (!groups[coa]) {
      groups[coa] = {
        jenis: coa,
        rows: [],
        total: {
          Jan: 0,
          Feb: 0,
          Mar: 0,
          Apr: 0,
          May: 0,
          Jun: 0,
          Jul: 0,
          Aug: 0,
          Sep: 0,
          Oct: 0,
          Nov: 0,
          Dec: 0
        }
      }
    }

    groups[coa].rows.push(row)

    bulanList.forEach(bulan => {
      groups[coa].total[bulan] += Number(row[bulan]) || 0
    })
  })

  return Object.values(groups)
})

const grandTotal = computed(() => {
  const total = {
    Jan: 0,
    Feb: 0,
    Mar: 0,
    Apr: 0,
    May: 0,
    Jun: 0,
    Jul: 0,
    Aug: 0,
    Sep: 0,
    Oct: 0,
    Nov: 0,
    Dec: 0
  }

  pivotData.value.forEach(row => {
    bulanList.forEach(bulan => {
      total[bulan] += Number(row[bulan]) || 0
    })
  })

  return total
})

const formatRupiah = val => {
  if (!val) return '-'
  return new Intl.NumberFormat('id-ID').format(val)
}

const exportPDF = () => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  })

  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('Laporan Pivot Pembelian', 14, 15)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Rekap pembelian per jenis, supplier, dan Coa', 14, 21)

  let startY = 30

const tableBody = []

groupedPivotData.value.forEach(group => {
  // Baris judul kelompok jenis
  tableBody.push([
    {
      content: `Jenis: ${group.jenis}`,
      colSpan: bulanList.length + 3,
      styles: {
        fontStyle: 'bold',
        fillColor: [226, 232, 240],
        textColor: [15, 23, 42],
        halign: 'left'
      }
    }
  ])

  // Isi data supplier
  group.rows.forEach((row, index) => {
    tableBody.push([
      index + 1,
      row.NamaSupplier,
      ...bulanList.map(bulan => formatRupiah(row[bulan])),
      formatRupiah(getAvgRow(row))
    ])
  })

  // Total per jenis
  tableBody.push([
    '',
    `TOTAL ${group.jenis}`,
    ...bulanList.map(bulan => formatRupiah(group.total[bulan])),
    formatRupiah(getAvgGroup(group))
  ])
})

const columnStyles = {
  0: { cellWidth: 10, halign: 'center' },
  1: { cellWidth: 45 }
}

bulanList.forEach((bulan, index) => {
  columnStyles[index + 2] = { halign: 'right' }
})

columnStyles[bulanList.length + 2] = { halign: 'right' }

autoTable(doc, {
  startY,
  head: [[
    'No',
    'Supplier',
    ...bulanList,
    'Rata-rata'
  ]],
  body: tableBody,
  theme: 'grid',
  styles: {
    fontSize: 7,
    cellPadding: 1.5,
    overflow: 'linebreak'
  },
  headStyles: {
    fillColor: [15, 23, 42],
    textColor: [255, 255, 255],
    fontStyle: 'bold'
  },
  columnStyles,
  didParseCell: data => {
    const row = data.row.raw

    const isTotalRow =
      Array.isArray(row) &&
      typeof row[1] === 'string' &&
      row[1].startsWith('TOTAL')

    if (isTotalRow) {
      data.cell.styles.fontStyle = 'bold'
      data.cell.styles.fillColor = [241, 245, 249]
      data.cell.styles.textColor = [15, 23, 42]
    }
  }
})

startY = doc.lastAutoTable.finalY + 10

  // GRAND TOTAL
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('Grand Total', 14, startY)

  autoTable(doc, {
    startY: startY + 4,
    body: [[
      '',
      'GRAND TOTAL',
      ...bulanList.map(bulan => formatRupiah(grandTotal.value[bulan])),
       formatRupiah(getAvgGrandTotal())
    ]],
    theme: 'grid',
    styles: {
      fontSize: 7,
      cellPadding: 1.5,
      fontStyle: 'bold',
      textColor: [255, 255, 255],
      fillColor: [15, 23, 42]
    },
    columnStyles: {
      0: { cellWidth: 10 },
      2: { cellWidth: 45 },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
      7: { halign: 'right' },
      8: { halign: 'right' },
      9: { halign: 'right' },
      10: { halign: 'right' },
      11: { halign: 'right' },
      12: { halign: 'right' },
      13: { halign: 'right' },
      14: { halign: 'right' }
    }
  })

  doc.save('laporan-pivot-pembelian.pdf')
}

const getTotalRow = row => {
  return bulanList.reduce((sum, bulan) => {
    return sum + (Number(row[bulan]) || 0)
  }, 0)
}



const getSumGroup = group => {
  const total = bulanList.reduce((sum, bulan) => {
    return sum + (Number(group.total[bulan]) || 0)
  }, 0)
  return total 
}

const getSumGrandTotal = () => {
  const total = bulanList.reduce((sum, bulan) => {
    return sum + (Number(grandTotal.value[bulan]) || 0)
  }, 0)
  return total
}


const getAvgRow = row => {
  const bulanAktif = bulanList.filter(bulan => Number(row[bulan]) > 0).length

  if (bulanAktif === 0) return 0

  return getTotalRow(row) / bulanAktif
}

const getAvgGroup = group => {
  const total = bulanList.reduce((sum, bulan) => {
    return sum + (Number(group.total[bulan]) || 0)
  }, 0)

  const bulanAktif = bulanList.filter(bulan => Number(group.total[bulan]) > 0).length

  if (bulanAktif === 0) return 0

  return total / bulanAktif
}

const getAvgGrandTotal = () => {
  const total = bulanList.reduce((sum, bulan) => {
    return sum + (Number(grandTotal.value[bulan]) || 0)
  }, 0)

  const bulanAktif = bulanList.filter(bulan => Number(grandTotal.value[bulan]) > 0).length

  if (bulanAktif === 0) return 0

  return total / bulanAktif
}

onMounted(() => {
  getData()
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-100 via-gray-50 to-slate-200 p-6">

    <!-- HEADER -->
        <div class="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
            <h2 class="text-3xl font-black tracking-tight text-slate-800">
            📊 Pivot Pembelian
            </h2>

            <p class="mt-1 text-sm text-slate-500">
            Rekap pembelian per jenis, supplier, dan barang
            </p>
        </div>

        <div class="flex items-center gap-3">
            <button
            @click="exportPDF"
            class="rounded-xl bg-slate-900 px-5 py-2 text-sm font-bold text-white shadow hover:bg-slate-700"
            >
            Export PDF
            </button>

            <div class="rounded-2xl border border-white/70 bg-white/80 px-5 py-3 shadow-sm backdrop-blur">
            <p class="text-xs font-medium uppercase tracking-wider text-slate-400">
                Total Data
            </p>
            <p class="text-2xl font-black text-slate-800">
                {{ pivotData.length }}
            </p>
            </div>
        </div>
        </div>

    <!-- CARD -->
    <div class="overflow-hidden rounded-3xl border border-white/70 bg-white/90 shadow-xl shadow-slate-200/70 backdrop-blur">

      <!-- TOP BAR -->
      <div class="border-b bg-gradient-to-r from-slate-900 via-slate-800 to-gray-900 px-6 py-5">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-lg font-bold text-white">
              Laporan Pembelian Bulanan
            </h3>
            <p class="text-sm text-slate-300">
              Dikelompokkan berdasarkan jenis barang
            </p>
          </div>

          <div class="hidden rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white md:block">
            {{ groupedPivotData.length }} Jenis
          </div>
        </div>
      </div>

      <!-- LOADING -->
      <div
        v-if="loading"
        class="flex min-h-[300px] items-center justify-center text-slate-400"
      >
        <div class="text-center">
          <div class="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800"></div>
          <p class="font-medium">
            Loading data...
          </p>
        </div>
      </div>

      <!-- TABLE -->
      <div
        v-else
        class="max-h-[75vh] overflow-auto"
      >
       <table class="w-full border-collapse text-xs">

        <thead class="sticky top-0 z-20">
                <tr class="bg-slate-950 text-white">
                    <th class="border border-slate-700/70 px-3 py-2 text-left">
                    No
                    </th>

                    <th class="min-w-[240px] border border-slate-700/70 px-3 py-2 text-left">
                    Supplier
                    </th>


                    <th
                    v-for="bulan in bulanList"
                    :key="bulan"
                    class="min-w-[130px] border border-slate-700/70 px-3 py-2 text-right"
                    >
                    {{ bulan }}
                    </th>

                       <th class="min-w-[140px] border border-slate-700/70 px-3 py-2 text-right">
                        Total
                        </th>


                    <th class="min-w-[140px] border border-slate-700/70 px-3 py-2 text-right">
                        Rata-rata
                        </th>

                </tr>
        </thead>

          <tbody>
            <template
              v-for="group in groupedPivotData"
              :key="group.jenis"
            >

              <!-- GROUP HEADER -->
                    <tr>
                    <td
                        :colspan="4 + bulanList.length"
                        class="border-y border-slate-300 bg-gradient-to-r from-amber-100 via-yellow-50 to-white px-3 py-2"
                    >
                        <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <div class="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-xs text-white shadow">
                            ✦
                            </div>

                            <div>
                            <p class="text-[10px] font-bold uppercase tracking-widest text-amber-600">
                                Coa
                            </p>
                            <h4 class="text-sm font-black text-slate-800">
                                {{ group.jenis }}
                            </h4>
                            </div>
                        </div>

                        <div class="rounded-full bg-white px-3 py-1 text-[10px] font-bold text-slate-600 shadow-sm">
                            {{ group.rows.length }} item
                        </div>
                        </div>
                        
                    </td>
                    </tr>

                    <!-- DETAIL ROW -->
                    <tr
                    v-for="(row, i) in group.rows"
                    :key="group.jenis + '-' + i"
                    class="border-b transition hover:bg-slate-50"
                    :class="i % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'"
                    >
                    <td class="border border-slate-200 px-3 py-1.5 text-slate-500">
                        {{ i + 1 }}
                    </td>

                    <td class="border border-slate-200 px-3 py-1.5 text-slate-700">
                        {{ row.NamaSupplier }}
                    </td>


                    <td
                        v-for="bulan in bulanList"
                        :key="bulan"
                        class="border border-slate-200 px-3 py-1.5 text-right font-medium"
                        :class="row[bulan] ? 'text-slate-800' : 'text-slate-300'"
                    >
                        {{ formatRupiah(row[bulan]) }}
                    </td>

                     <td class="border border-slate-200 px-3 py-1.5 text-right font-black text-blue-700">
                        {{ formatRupiah(getTotalRow(row)) }}
                        </td>


                        <td class="border border-slate-200 px-3 py-1.5 text-right font-black text-blue-700">
                        {{ formatRupiah(getAvgRow(row)) }}
                        </td>

                    </tr>

                    <!-- GROUP TOTAL -->
                    <tr class="bg-slate-100 font-black text-slate-800">
                    <td
                        colspan="2"
                        class="border border-slate-300 px-3 py-2 text-right"
                    >
                        Total {{ group.jenis }}
                    </td>

                    <td
                        v-for="bulan in bulanList"
                        :key="bulan"
                        class="border border-slate-300 px-3 py-2 text-right"
                    >
                        {{ formatRupiah(group.total[bulan]) }}
                    </td>

                     <td class="border border-slate-300 px-3 py-2 text-right font-black text-blue-800">
                        {{ formatRupiah(getSumGroup(group)) }}
                        </td>

                    <td class="border border-slate-300 px-3 py-2 text-right font-black text-blue-800">
                        {{ formatRupiah(getAvgGroup(group)) }}
                        </td>

                    </tr>

            </template>

            <!-- GRAND TOTAL -->
                <tr class="sticky bottom-0 z-10 bg-gradient-to-r from-slate-950 to-slate-800 font-black text-white shadow-lg">
                <td
                    colspan="2"
                    class="border border-slate-700 px-3 py-2 text-right"
                >
                    GRAND TOTAL
                </td>

                <td
                    v-for="bulan in bulanList"
                    :key="bulan"
                    class="border border-slate-700 px-3 py-2 text-right"
                >
                    {{ formatRupiah(grandTotal[bulan]) }}
                </td>

                  <td class="border border-slate-700 px-3 py-2 text-right">
                    {{ formatRupiah(getSumGrandTotal()) }}
                    </td>



                <td class="border border-slate-700 px-3 py-2 text-right">
                    {{ formatRupiah(getAvgGrandTotal()) }}
                    </td>

                </tr>
          </tbody>

        </table>
      </div>

    </div>

  </div>
</template>