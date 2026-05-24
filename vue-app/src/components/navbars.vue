<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import logo from '@/assets/logo.png'

const route = useRoute()
const router = useRouter()

const isScrolled = ref(false)
const isOpen = ref(false)
const isMobileMenu = ref(false)

// 🔐 cek login
const isLogin = computed(() => !!localStorage.getItem('token'))

// 🔓 logout
const logout = () => {
  localStorage.removeItem('token')
  router.push('/')
}

const menuClass = (path) => {
  return [
    'relative hover:text-blue-500 transition',
    isActive(path) ? 'text-blue-600 font-semibold' : ''
  ]
}

onMounted(() => {
  window.addEventListener('scroll', () => {
    isScrolled.value = window.scrollY > 50
  })
})

const isActive = (path) => route.path === path
</script>

<template>
<nav :class="[
  'fixed w-full z-50 transition-all duration-300 px-6 flex justify-between items-center backdrop-blur-lg',
  isScrolled 
    ? 'bg-white shadow-md py-3 text-gray-800' 
    : 'bg-white/80 py-4 text-gray-800'
]">

  <!-- LOGO -->
  <div class="flex items-center gap-3 cursor-pointer" @click="$router.push('/dashboard')">
    <img :src="logo" class="w-9" />
    <h1 class="font-bold text-lg">ERP System</h1>
  </div>

  <!-- MENU -->
  <ul class="hidden md:flex gap-6 text-sm font-medium">

    <li>
      <router-link to="/dashboard" :class="menuClass('/dashboard')">
        Dashboard
      </router-link>
    </li>

    <li>
      <router-link to="/kaskecil" :class="menuClass('/kaskecil')">
        Kas Kecil
      </router-link>
    </li>

    <li>
      <router-link to="/transaksi" :class="menuClass('/transaksi')">
        Transaksi
      </router-link>
    </li>

  </ul>

  <!-- USER -->
  <div class="flex items-center gap-3">

    <!-- kalau login -->
    <div v-if="isLogin" class="flex items-center gap-3">

      <span class="text-sm text-gray-600">
        👤 Admin
      </span>

      <button 
        @click="logout"
        class="bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600"
      >
        Logout
      </button>

    </div>

    <!-- kalau belum login -->
    <div v-else>
      <router-link 
        to="/login"
        class="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm"
      >
        Login
      </router-link>
    </div>

  </div>

</nav>
</template>