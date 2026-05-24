import { createRouter, createWebHistory } from 'vue-router'

import AdminLayout from '@/layouts/adminLayout.vue'
import PublicLayout from '@/layouts/publicLayout.vue'

const routes = [

  // ===============================
  // PUBLIC WEBSITE
  // ===============================
  {
    path: '/',
    component: PublicLayout,
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/views/public/home.vue')
      },
      {
        path: 'tentang',
        name: 'Tentang',
        component: () => import('@/views/public/tentang.vue')
      },
      {
        path: 'kontak',
        name: 'Kontak',
        component: () => import('@/views/public/kontak.vue')
      },
      {
        path: 'login',
        name: 'Login',
        component: () => import('@/auth/login.vue'),
        meta: { guestOnly: true }
      }
    ]
  },


  // ===============================
  // ADMIN AREA
  // ===============================
  {
    path: '/',
    component: AdminLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard.vue')
      },
      {
        path: 'kaskecil',
        name: 'KasKecil',
        component: () => import('@/views/Kaskecil/index.vue')
      },
      {
        path: 'pengajuan',
        name: 'Pengajuan',
        component: () => import('@/views/pengajuan/index.vue')
      },
            {
        path: 'otorisasi',
        name: 'Otorisasi',
        component: () => import('@/views/otorisasi/index.vue')
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/user/index.vue')
      },
      {
        path: 'users_tambah',
        name: 'UsersTambah',
        component: () => import('@/views/user/tambah.vue')
      },
      {
        path: 'users_edit/:id',
        name: 'UsersEdit',
        component: () => import('@/views/user/edit.vue')
      },
      {
        path: 'pembelian',
        name: 'Pembelian',
        component: () => import('@/views/pembelian/rekappembelian.vue')
      },
      {
        path: 'pembayaran',
        name: 'Pembayaran',
        component: () => import('@/views/pembayaran/rekappembayaran.vue')
      }
    ]
  },


  // ===============================
  // 404 REDIRECT
  // ===============================
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }

]

const router = createRouter({
  history: createWebHistory(),
  routes
})


// ===============================
// ROUTE GUARD
// ===============================
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')

  // Kalau halaman butuh login tapi token tidak ada
  if (to.meta.requiresAuth && !token) {
    next('/login')
    return
  }

  // Kalau sudah login lalu buka /login, arahkan ke dashboard
  if (to.meta.guestOnly && token) {
    next('/dashboard')
    return
  }

  next()
})

export default router