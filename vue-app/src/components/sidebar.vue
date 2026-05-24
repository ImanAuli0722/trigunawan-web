<script setup>
import { ref, onMounted  } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/services/api'


// ICON
import {
  LayoutDashboard,
  Wallet,
  FileText,
  LogOut,
  ChevronLeft,
  ChevronRight,
   ChevronDown,
  ClipboardList,
  Boxes,
  ListChecks,
  RefreshCcw
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const isCollapse = ref(false)

const stokOpnameOpen = ref(false)

const stokOpnameMenus = [
  {
    label: 'Data Stok Opname',
    path: '/stokopname',
    icon: ClipboardList
  },
  {
    label: 'Input Opname',
    path: '/stokopname/input',
    icon: Boxes
  },
  {
    label: 'Hasil Opname',
    path: '/stokopname/hasil',
    icon: ListChecks
  },
  {
    label: 'Adjustment Stok',
    path: '/stokopname/adjustment',
    icon: RefreshCcw
  }
]

const isStokOpnameActive = () => {
  return stokOpnameMenus.some(menu => route.path === menu.path)
}

const toggleStokOpnameMenu = () => {
  if (isCollapse.value) {
    router.push('/stokopname')
    return
  }

  stokOpnameOpen.value = !stokOpnameOpen.value
}

// 🔥 USER LOGIN (DARI LOCALSTORAGE)
const user = ref({
  name: 'Guest',
  role: 'User'
})

// ACTIVE MENU
const isActive = (path) => route.path === path

const toggleSidebar = () => {
  isCollapse.value = !isCollapse.value
}

const logout =async () => {
    try {
      await api.post('/api/auth/logout')
    } catch (error) {
      console.error('Logout otomatis gagal:', error)
    } finally {
      localStorage.removeItem('token')
      localStorage.removeItem('user')

      router.push('/')
    }
  }

 

const menuClass = (path) => {
  return [
    'flex items-center gap-3 px-3 py-2 rounded-lg transition text-sm',
    isActive(path)
      ? 'bg-blue-100 text-blue-600 font-semibold'
      : 'text-gray-600 hover:bg-gray-100'
  ]
}

onMounted(() => {
  const savedUser = localStorage.getItem('user')

  if (savedUser) {
    user.value = JSON.parse(savedUser)
  }
})
</script>
<template>
  <aside
    :class="[
      'relative h-screen bg-white border-r border-slate-200 flex flex-col transition-all duration-300 shadow-sm',
      isCollapse ? 'w-[84px]' : 'w-[272px]'
    ]"
  >

    <!-- Accent Line -->
    <div class="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-blue-500/40 via-slate-200 to-transparent"></div>


    <!-- ================= HEADER ================= -->
    <div class="relative flex items-center border-b border-slate-200 px-4 py-4">

      <!-- BRAND FULL -->
      <div v-if="!isCollapse" class="flex items-center gap-3 min-w-0">

        <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md">
          <span class="text-sm font-extrabold">TG</span>
        </div>

        <div class="min-w-0">
          <h2 class="truncate text-sm font-extrabold text-slate-800">
            Trigunawan
          </h2>

        </div>

      </div>

      <!-- BRAND COLLAPSE -->
      <div
        v-else
        class="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md"
      >
        <span class="text-sm font-extrabold">TG</span>
      </div>

      <!-- TOGGLE BUTTON -->
      <button
        @click="toggleSidebar"
        class="absolute -right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-blue-50 hover:text-blue-600"
      >
        <ChevronLeft v-if="!isCollapse" size="16" />
        <ChevronRight v-else size="16" />
      </button>

    </div>


    <!-- ================= USER PANEL ================= -->

    <!-- FULL USER -->
    <div v-if="!isCollapse" class="p-4">

      <div class="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4 shadow-sm">

        <div class="flex items-center gap-3">

          <!-- AVATAR -->
          <div class="relative">
            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-lg font-extrabold text-white shadow-md">
              {{ (user?.name || 'U').charAt(0).toUpperCase() }}
            </div>

            <span class="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500"></span>
          </div>

          <!-- INFO -->
          <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-extrabold text-slate-800">
              {{ user?.name || 'User' }}
            </div>

            <div class="mt-0.5 truncate text-xs font-semibold text-slate-500">
              {{ user?.role || 'Role' }}
            </div>

            <div class="mt-1 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-bold text-green-700">
              <span class="h-1.5 w-1.5 rounded-full bg-green-500"></span>
              Online
            </div>
          </div>

        </div>

      </div>

    </div>

    <!-- COLLAPSE USER -->
    <div v-else class="flex justify-center border-b border-slate-100 py-4">

      <div
        class="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-base font-extrabold text-white shadow-md"
        :title="`${user?.name || 'User'} - ${user?.role || 'Role'}`"
      >
        {{ (user?.name || 'U').charAt(0).toUpperCase() }}

        <span class="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500"></span>
      </div>

    </div>


    <!-- ================= MENU ================= -->
    <nav class="sidebar-scroll flex-1 overflow-y-auto px-3 py-4">

      <div
        v-if="!isCollapse"
        class="mb-2 px-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-400"
      >
        Main Menu
      </div>

      <ul class="space-y-1.5">

        <!-- DASHBOARD -->
        <li>
          <router-link to="/dashboard" custom v-slot="{ href, navigate, isActive }">
            <a
              :href="href"
              @click="navigate"
              :title="isCollapse ? 'Dashboard' : ''"
              :class="[
                'group relative flex items-center rounded-2xl px-3 py-3 text-sm font-bold transition-all duration-200',
                isCollapse ? 'justify-center' : 'gap-3',
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              ]"
            >
              <span
                v-if="isActive && !isCollapse"
                class="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white"
              ></span>

              <LayoutDashboard
                size="19"
                :class="isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'"
              />

              <span v-if="!isCollapse" class="truncate">
                Dashboard
              </span>

              <!-- TOOLTIP COLLAPSE -->
              <span
                v-if="isCollapse"
                class="pointer-events-none absolute left-[calc(100%+12px)] z-50 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100"
              >
                Dashboard
              </span>
            </a>
          </router-link>
        </li>


        <!-- KAS KECIL -->
        <li>
          <router-link to="/kaskecil" custom v-slot="{ href, navigate, isActive }">
            <a
              :href="href"
              @click="navigate"
              :title="isCollapse ? 'Kas Kecil' : ''"
              :class="[
                'group relative flex items-center rounded-2xl px-3 py-3 text-sm font-bold transition-all duration-200',
                isCollapse ? 'justify-center' : 'gap-3',
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              ]"
            >
              <span
                v-if="isActive && !isCollapse"
                class="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white"
              ></span>

              <Wallet
                size="19"
                :class="isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'"
              />

              <span v-if="!isCollapse" class="truncate">
                Kas Kecil
              </span>

              <span
                v-if="isCollapse"
                class="pointer-events-none absolute left-[calc(100%+12px)] z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100"
              >
                Kas Kecil
              </span>
            </a>
          </router-link>
        </li>

   <!-- OTORISASI-->
        <li>
          <router-link to="/pengajuan" custom v-slot="{ href, navigate, isActive }">
            <a
              :href="href"
              @click="navigate"
              :title="isCollapse ? 'Pengajuan' : ''"
              :class="[
                'group relative flex items-center rounded-2xl px-3 py-3 text-sm font-bold transition-all duration-200',
                isCollapse ? 'justify-center' : 'gap-3',
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              ]"
            >
              <span
                v-if="isActive && !isCollapse"
                class="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white"
              ></span>

              <FileText
                size="19"
                :class="isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'"
              />

              <span v-if="!isCollapse" class="truncate">
                 Pengajuan
              </span>

              <span
                v-if="isCollapse"
                class="pointer-events-none absolute left-[calc(100%+12px)] z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100"
              >
                Pengajuan
              </span>
            </a>
          </router-link>
        </li>


        <!-- OTORISASI-->
        <li>
          <router-link to="/otorisasi" custom v-slot="{ href, navigate, isActive }">
            <a
              :href="href"
              @click="navigate"
              :title="isCollapse ? 'Otorisasi' : ''"
              :class="[
                'group relative flex items-center rounded-2xl px-3 py-3 text-sm font-bold transition-all duration-200',
                isCollapse ? 'justify-center' : 'gap-3',
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              ]"
            >
              <span
                v-if="isActive && !isCollapse"
                class="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white"
              ></span>

              <FileText
                size="19"
                :class="isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'"
              />

              <span v-if="!isCollapse" class="truncate">
                Otorisasi Pengajuan
              </span>

              <span
                v-if="isCollapse"
                class="pointer-events-none absolute left-[calc(100%+12px)] z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100"
              >
                Otorisasi Pengajuan
              </span>
            </a>
          </router-link>
        </li>

        

        <!-- Pembelian -->
        <li>
          <router-link to="/pembayaran" custom v-slot="{ href, navigate, isActive }">
            <a
              :href="href"
              @click="navigate"
              :title="isCollapse ? 'Management User' : ''"
              :class="[
                'group relative flex items-center rounded-2xl px-3 py-3 text-sm font-bold transition-all duration-200',
                isCollapse ? 'justify-center' : 'gap-3',
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              ]"
            >
              <span
                v-if="isActive && !isCollapse"
                class="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white"
              ></span>

              <FileText
                size="19"
                :class="isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'"
              />

              <span v-if="!isCollapse" class="truncate">
                Pembayaran
              </span>

              <span
                v-if="isCollapse"
                class="pointer-events-none absolute left-[calc(100%+12px)] z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100"
              >
                Pembayaran 
              </span>
            </a>
          </router-link>
        </li>

          <!-- Pembelian -->
        <li>
          <router-link to="/pembelian" custom v-slot="{ href, navigate, isActive }">
            <a
              :href="href"
              @click="navigate"
              :title="isCollapse ? 'Management User' : ''"
              :class="[
                'group relative flex items-center rounded-2xl px-3 py-3 text-sm font-bold transition-all duration-200',
                isCollapse ? 'justify-center' : 'gap-3',
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              ]"
            >
              <span
                v-if="isActive && !isCollapse"
                class="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white"
              ></span>

              <FileText
                size="19"
                :class="isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'"
              />

              <span v-if="!isCollapse" class="truncate">
                Pembelian
              </span>

              <span
                v-if="isCollapse"
                class="pointer-events-none absolute left-[calc(100%+12px)] z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100"
              >
                Pembelian 
              </span>
            </a>
          </router-link>
        </li>

  <!-- stok opname-->
      <!-- STOK OPNAME WITH SUB MENU -->
<li>

  <!-- PARENT MENU -->
  <button
    type="button"
    @click="toggleStokOpnameMenu"
    :title="isCollapse ? 'Stok Opname' : ''"
    :class="[
      'group relative flex w-full items-center rounded-2xl px-3 py-3 text-sm font-bold transition-all duration-200',
      isCollapse ? 'justify-center' : 'gap-3',
      isStokOpnameActive()
        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    ]"
  >
    <span
      v-if="isStokOpnameActive() && !isCollapse"
      class="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white"
    ></span>

    <FileText
      size="19"
      :class="isStokOpnameActive()
        ? 'text-white'
        : 'text-slate-400 group-hover:text-blue-600'"
    />

    <span v-if="!isCollapse" class="flex-1 truncate text-left">
      Stok Opname
    </span>

    <ChevronDown
      v-if="!isCollapse"
      size="16"
      :class="[
        'transition-transform duration-200',
        stokOpnameOpen || isStokOpnameActive() ? 'rotate-180' : ''
      ]"
    />

    <!-- TOOLTIP COLLAPSE -->
    <span
      v-if="isCollapse"
      class="pointer-events-none absolute left-[calc(100%+12px)] z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100"
    >
      Stok Opname
    </span>
  </button>

  <!-- SUB MENU -->
  <transition name="submenu">
    <ul
      v-if="!isCollapse && (stokOpnameOpen || isStokOpnameActive())"
      class="mt-2 space-y-1 rounded-2xl border border-slate-100 bg-slate-50/80 p-2"
    >
      <li
        v-for="menu in stokOpnameMenus"
        :key="menu.path"
      >
        <router-link
          :to="menu.path"
          custom
          v-slot="{ href, navigate, isActive }"
        >
          <a
            :href="href"
            @click="navigate"
            :class="[
              'group/sub flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition-all duration-200',
              isActive
                ? 'bg-white text-blue-700 shadow-sm ring-1 ring-blue-100'
                : 'text-slate-500 hover:bg-white hover:text-slate-800'
            ]"
          >
            <span
              :class="[
                'flex h-7 w-7 items-center justify-center rounded-lg transition',
                isActive
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-white text-slate-400 group-hover/sub:text-blue-600'
              ]"
            >
              <component
                :is="menu.icon"
                size="15"
              />
            </span>

            <span class="truncate">
              {{ menu.label }}
            </span>
          </a>
        </router-link>
      </li>
    </ul>
  </transition>

</li>


           <!-- management user -->
        <li>
          <router-link to="/users" custom v-slot="{ href, navigate, isActive }">
            <a
              :href="href"
              @click="navigate"
              :title="isCollapse ? 'Management User' : ''"
              :class="[
                'group relative flex items-center rounded-2xl px-3 py-3 text-sm font-bold transition-all duration-200',
                isCollapse ? 'justify-center' : 'gap-3',
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              ]"
            >
              <span
                v-if="isActive && !isCollapse"
                class="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white"
              ></span>

              <FileText
                size="19"
                :class="isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'"
              />

              <span v-if="!isCollapse" class="truncate">
                Management User 
              </span>

              <span
                v-if="isCollapse"
                class="pointer-events-none absolute left-[calc(100%+12px)] z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100"
              >
                Management User 
              </span>
            </a>
          </router-link>
        </li>

      </ul>

    </nav>


    <!-- ================= FOOTER ================= -->
    <div class="border-t border-slate-200 p-3">

      <!-- SYSTEM STATUS FULL -->
      <div
        v-if="!isCollapse"
        class="mb-3 rounded-2xl border border-slate-200 bg-slate-50 p-3"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs font-bold text-slate-700">
              Oriental System
            </p>
            <p class="mt-0.5 text-[11px] text-slate-400">
              Secure session active
            </p>
          </div>

          <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-green-100 text-green-600">
            <span class="h-2 w-2 rounded-full bg-green-500"></span>
          </span>
        </div>
      </div>

      <!-- LOGOUT -->
      <button
        @click="logout"
        :class="[
          'group flex w-full items-center rounded-2xl text-sm font-bold text-red-600 transition-all duration-200 hover:bg-red-50',
          isCollapse ? 'justify-center px-0 py-3' : 'gap-3 px-3 py-3'
        ]"
        :title="isCollapse ? 'Logout' : ''"
      >
        <LogOut size="19" class="text-red-500 group-hover:scale-110 transition" />

        <span v-if="!isCollapse">
          Logout
        </span>
      </button>

    </div>

  </aside>
</template>

<style scoped>
.submenu-enter-active,
.submenu-leave-active {
  transition: all 0.2s ease;
}

.submenu-enter-from,
.submenu-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>