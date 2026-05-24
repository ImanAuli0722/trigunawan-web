<script setup>
import { ref, computed } from 'vue'
import api from '@/services/api'
import logo from '@/assets/logo.png'
import companyImage from '@/assets/img/oti.webp'

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

const currentYear = new Date().getFullYear()

const isFormValid = computed(() => {
  return username.value.trim() !== '' && password.value.trim() !== ''
})

const togglePassword = () => {
  showPassword.value = !showPassword.value
}

const handleLogin = async () => {
  if (!isFormValid.value || isLoading.value) return

  isLoading.value = true
  errorMessage.value = ''

  try {
    const res = await api.post('api/auth/login', {
      username: username.value,
      password: password.value
    })

    if (res.data.status === 'success') {
      localStorage.setItem('token', res.data.token)

      localStorage.setItem('user', JSON.stringify({
        name: res.data.user.username,
        role: res.data.user.role
      }))

      window.location.href = '/dashboard'
    } else {
      errorMessage.value = res.data.message || 'Username atau password salah'
    }

  } catch (err) {
    errorMessage.value =
      err.response?.data?.message ||
      'Server sedang bermasalah. Silakan coba beberapa saat lagi.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="login-page min-h-screen overflow-hidden">

    <!-- Decorative Background -->
    <div class="floating-shape shape-1"></div>
    <div class="floating-shape shape-2"></div>
    <div class="floating-shape shape-3"></div>

    <div class="relative z-10 flex min-h-screen">

      <!-- LEFT PANEL -->
      <div class="hidden lg:flex lg:w-[55%] relative overflow-hidden">

        <img
          :src="companyImage"
          class="absolute inset-0 h-full w-full object-cover scale-105 left-image"
          alt="Oriental Textile Indonesia"
        />

        <div class="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-blue-950/80 to-blue-800/70"></div>

        <div class="absolute inset-0 pattern-overlay"></div>

        <div class="relative z-10 flex h-full flex-col justify-between px-16 py-14 text-white">


     <div class="hidden lg:flex justify-center items-center">
  
      <div class="logo-wrapper flex items-center justify-center gap-5">

        <!-- LOGO CARD -->
        <div class="relative">
          <div class="absolute -inset-3 rounded-full bg-blue-400/20 blur-2xl"></div>

          <div class="relative flex h-[92px] w-[92px] items-center justify-center rounded-3xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur-md">
            <img
              :src="logo"
              class="h-full w-full object-contain"
              alt="Logo"
            />
          </div>
        </div>

        <!-- TEXT BRAND -->
        <div class="text-left">

          <div class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 backdrop-blur">
            <span class="h-2 w-2 rounded-full bg-green-400 shadow-[0_0_12px_rgba(74,222,128,0.9)]"></span>
            <span class="text-[10px] font-extrabold uppercase tracking-[0.25em] text-blue-100">
              Company Portal
            </span>
          </div>

          <h2 class="mt-3 text-3xl font-black uppercase tracking-[0.14em] text-white drop-shadow-lg">
            Oriental Textile Indonesia
          </h2>

        

          <p class="mt-3 text-xs font-bold uppercase tracking-[0.22em] text-blue-100/90">
            Circular Knitting, Dyeing &amp; Finishing
          </p>

        </div>

      </div>

        </div>

          <div class="max-w-xl reveal-left">
            <span class="mb-5 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur-md">
              <i class="fa fa-shield-alt mr-2"></i>
              Secure Company Portal
            </span>

            <h1 class="text-5xl font-extrabold leading-tight tracking-tight">
              Kelola Keuangan dan Operasional Lebih Efisien
            </h1>

            <p class="mt-5 text-lg leading-relaxed text-blue-50/90">
              Sistem terintegrasi untuk membantu pengelolaan kas, transaksi,
              laporan, dan aktivitas operasional perusahaan secara cepat dan akurat.
            </p>

            <div class="mt-8 grid grid-cols-3 gap-4">
              <div class="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <div class="mb-2 text-2xl">
                  <i class="fa fa-chart-line"></i>
                </div>
                <p class="text-sm font-semibold">Realtime</p>
                <p class="mt-1 text-xs text-blue-100">Monitoring data</p>
              </div>

              <div class="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <div class="mb-2 text-2xl">
                  <i class="fa fa-lock"></i>
                </div>
                <p class="text-sm font-semibold">Aman</p>
                <p class="mt-1 text-xs text-blue-100">Login protected</p>
              </div>

              <div class="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <div class="mb-2 text-2xl">
                  <i class="fa fa-database"></i>
                </div>
                <p class="text-sm font-semibold">Terpusat</p>
                <p class="mt-1 text-xs text-blue-100">Data perusahaan</p>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between text-sm text-blue-100/80">
            <span>© {{ currentYear }} Oriental Textile Indonesia</span>
            <span class="inline-flex items-center gap-2">
              <span class="h-2 w-2 rounded-full bg-green-400 pulse-dot"></span>
              System Online
            </span>
          </div>

        </div>
      </div>


      <!-- RIGHT PANEL -->
      <div class="flex w-full items-center justify-center px-5 py-10 lg:w-[45%]">

        <transition name="login-fade" appear>
          <div class="login-card w-full max-w-md">

            <!-- BRAND / TITLE -->
            <div class="mb-8 text-center">

              <div class="relative inline-block">

                <div class="absolute -inset-5 rounded-3xl bg-blue-500/20 blur-2xl"></div>

                <div class="relative px-4 py-3">

                  <p class="text-[11px] font-extrabold uppercase tracking-[0.35em] text-blue-100/80">
                    PT
                  </p>

                  <h1 class="mt-1 text-4xl font-black uppercase tracking-[0.16em] text-white drop-shadow-lg">
                    Oriental
                  </h1>

                  <h2 class="mt-1 text-xl font-extrabold uppercase tracking-[0.22em] text-cyan-100">
                    Textile Indonesia
                  </h2>

                    <div class="mx-auto mt-3 h-px w-48 bg-gradient-to-r from-transparent via-white to-transparent"></div>

                  <p class="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-blue-100/90">
                    Circular Kniting, Dyeing & Finishing
                  </p>

                </div>

              </div>

            </div>



            <!-- Error Message -->
            <transition name="alert-slide">
              <div
                v-if="errorMessage"
                class="mb-5 flex items-start gap-3 rounded-2xl border border-red-300/30 bg-red-500/15 p-4 text-sm text-red-50 backdrop-blur-md"
              >
                <div class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-500/20">
                  <i class="fa fa-exclamation-circle"></i>
                </div>

                <div>
                  <p class="font-semibold">Login gagal</p>
                  <p class="mt-0.5 text-red-50/90">
                    {{ errorMessage }}
                  </p>
                </div>
              </div>
            </transition>

            <form @submit.prevent="handleLogin" class="space-y-5">

              <!-- Username -->
              <div>
                <label class="mb-2 block text-sm font-semibold text-blue-50">
                  Username
                </label>

                <div class="input-wrapper">
                  <div class="input-icon">
                    <i class="fa fa-user"></i>
                  </div>

                  <input
                    v-model="username"
                    type="text"
                    class="modern-input"
                    placeholder="Masukkan username"
                    autocomplete="username"
                    required
                  />
                </div>
              </div>

              <!-- Password -->
              <div>
                <div class="mb-2 flex items-center justify-between">
                  <label class="block text-sm font-semibold text-blue-50">
                    Password
                  </label>

                  <span class="text-xs text-blue-100/80">
                    Private access
                  </span>
                </div>

                <div class="input-wrapper">
                  <div class="input-icon">
                    <i class="fa fa-lock"></i>
                  </div>

                  <input
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    class="modern-input pr-12"
                    placeholder="Masukkan password"
                    autocomplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    class="password-toggle"
                    @click="togglePassword"
                  >
                    <i
                      class="fa"
                      :class="showPassword ? 'fa-eye-slash' : 'fa-eye'"
                    ></i>
                  </button>
                </div>
              </div>

              <!-- Button -->
              <button
                type="submit"
                class="btn-login"
                :disabled="isLoading || !isFormValid"
              >
                <span v-if="!isLoading" class="relative z-10 flex items-center justify-center gap-2">
                  <i class="fa fa-sign-in-alt"></i>
                  Login ke Dashboard
                </span>

                <span v-else class="relative z-10 flex items-center justify-center gap-2">
                  <i class="fa fa-spinner fa-spin"></i>
                  Memproses...
                </span>
              </button>

            </form>

            <div class="mt-7 flex items-center justify-center gap-2 text-xs text-blue-100/80">
              <i class="fa fa-shield-alt"></i>
              <span>Akses dilindungi dan hanya untuk pengguna terdaftar</span>
            </div>

          </div>
        </transition>

      </div>

    </div>
  </div>
</template>

 