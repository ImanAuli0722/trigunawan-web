<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

const router = useRouter()

const username = ref('')
const role = ref('')
const password = ref('')
const password_confirm = ref('')
const ttd = ref(null)
const ttdPreview = ref('')

const loading = ref(false)
const error = ref('')
const success = ref('')

const showPassword = ref(false)
const showPasswordConfirm = ref(false)
const dragActive = ref(false)
const fileInputRef = ref(null)

const roleOptions = [
  {
    value: 'admin',
    label: 'Admin',
    desc: 'Akses penuh sistem',
    icon: 'fa-user-shield',
    class: 'border-red-100 bg-red-50 text-red-700'
  },
    {
    value: 'admin keuangan',
    label: 'Admin Keuangan',
    desc: 'Input',
    icon: 'fa-user-shield',
    class: 'border-red-100 bg-red-50 text-red-700'
  },

      {
    value: 'Admin Akunting',
    label: 'Admin Akunting',
    desc: 'Admin Akunting',
    icon: 'fa-user-shield',
    class: 'border-red-100 bg-red-50 text-red-700'
  },
        {
    value: 'Admin Akunting',
    label: 'Admin Akunting',
    desc: 'Input',
    icon: 'fa-user-shield',
    class: 'border-red-100 bg-red-50 text-red-700'
  },

    {
    value: 'Keuangan',
    label: 'Keuangan',
    desc: 'Input, Approve Keuangan',
    icon: 'fa-user-shield',
    class: 'border-red-100 bg-red-50 text-red-700'
  },

      {
    value: 'Account Receivable',
    label: 'Account Receivable',
    desc: 'Input',
    icon: 'fa-user-shield',
    class: 'border-red-100 bg-red-50 text-red-700'
  },

  {
    value: 'Supervisor',
    label: 'Supervisor',
    desc: 'Input, Approve Kabag Akunting, Posting',
    icon: 'fa-user-check',
    class: 'border-amber-100 bg-amber-50 text-amber-700'
  },
  {
    value: 'Kabag Akunting',
    label: 'Kabag Akunting',
    desc: 'Input, Approve Kabag Akunting, Posting',
    icon: 'fa-briefcase',
    class: 'border-blue-100 bg-blue-50 text-blue-700'
  },
    {
    value: 'General Manager',
    label: 'General Manager',
    desc: 'Approve',
    icon: 'fa-briefcase',
    class: 'border-blue-100 bg-blue-50 text-blue-700'
  },
  {
    value: 'Direktur',
    label: 'Direktur',
    desc: 'Approval level tertinggi',
    icon: 'fa-crown',
    class: 'border-green-100 bg-green-50 text-green-700'
  }
]

const passwordMatch = computed(() => {
  return password.value === password_confirm.value
})

const isFormValid = computed(() => {
  return (
    username.value.trim() &&
    role.value &&
    password.value &&
    password_confirm.value &&
    passwordMatch.value &&
    !loading.value
  )
})

const selectedRole = computed(() => {
  return roleOptions.find(item => item.value === role.value)
})

const passwordScore = computed(() => {
  let score = 0

  if (password.value.length >= 6) score++
  if (password.value.length >= 8) score++
  if (/[A-Z]/.test(password.value) && /[a-z]/.test(password.value)) score++
  if (/[0-9]/.test(password.value)) score++
  if (/[^A-Za-z0-9]/.test(password.value)) score++

  return score
})

const passwordStrength = computed(() => {
  if (!password.value) {
    return {
      label: 'Belum diisi',
      width: '0%',
      class: 'bg-slate-200',
      textClass: 'text-slate-400'
    }
  }

  if (passwordScore.value <= 2) {
    return {
      label: 'Lemah',
      width: '35%',
      class: 'bg-red-500',
      textClass: 'text-red-600'
    }
  }

  if (passwordScore.value <= 4) {
    return {
      label: 'Sedang',
      width: '70%',
      class: 'bg-amber-500',
      textClass: 'text-amber-600'
    }
  }

  return {
    label: 'Kuat',
    width: '100%',
    class: 'bg-green-500',
    textClass: 'text-green-600'
  }
})

const setRole = (value) => {
  role.value = value
}

const clearAlert = () => {
  error.value = ''
  success.value = ''
}

const handleSelectedFile = (file) => {
  clearAlert()

  if (!file) return

  const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg']
  const maxSize = 2 * 1024 * 1024

  if (!allowedTypes.includes(file.type)) {
    error.value = 'Format tanda tangan harus PNG atau JPG'
    return
  }

  if (file.size > maxSize) {
    error.value = 'Ukuran file maksimal 2MB'
    return
  }

  if (ttdPreview.value) {
    URL.revokeObjectURL(ttdPreview.value)
  }

  ttd.value = file
  ttdPreview.value = URL.createObjectURL(file)
}

const handleFile = (e) => {
  const file = e.target.files?.[0]
  handleSelectedFile(file)
}

const handleDrop = (e) => {
  dragActive.value = false

  const file = e.dataTransfer.files?.[0]
  handleSelectedFile(file)
}

const removeTtd = () => {
  if (ttdPreview.value) {
    URL.revokeObjectURL(ttdPreview.value)
  }

  ttd.value = null
  ttdPreview.value = ''

  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

const saveUser = async () => {
  clearAlert()

  if (!username.value.trim() || !role.value || !password.value || !password_confirm.value) {
    error.value = 'Username, role, password, dan konfirmasi password wajib diisi'
    return
  }

  if (!passwordMatch.value) {
    error.value = 'Konfirmasi password tidak sama'
    return
  }

  loading.value = true

  try {
    const formData = new FormData()

    formData.append('username', username.value.trim())
    formData.append('role', role.value)
    formData.append('password', password.value)

    if (ttd.value) {
      formData.append('ttd', ttd.value)
    }

    await api.post('/api/users/tambah', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    success.value = 'User berhasil ditambahkan'

    setTimeout(() => {
      router.push('/users')
    }, 900)

  } catch (err) {
    console.error(err)

    error.value =
      err.response?.data?.error ||
      err.response?.data?.message ||
      'Gagal simpan user'
  } finally {
    loading.value = false
  }
}

onBeforeUnmount(() => {
  if (ttdPreview.value) {
    URL.revokeObjectURL(ttdPreview.value)
  }
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 p-4 md:p-6">

    <!-- PAGE HEADER -->
    <div class="mb-6">
      <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div>
          <div class="flex items-center gap-3">
            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-700 shadow-sm">
              <i class="fa fa-user-plus text-lg"></i>
            </div>

            <div>
              <h2 class="text-2xl font-extrabold text-slate-800">
                Tambah User
              </h2>

              <p class="mt-1 text-sm text-slate-500">
                Buat akun baru, tentukan role akses, dan upload tanda tangan digital.
              </p>
            </div>
          </div>
        </div>

        <router-link
          to="/users"
          class="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 shadow-sm transition hover:bg-slate-100"
        >
          <i class="fa fa-arrow-left"></i>
          Kembali ke Data User
        </router-link>

      </div>
    </div>


    <div class="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-3">

      <!-- LEFT INFO PANEL -->
      <div class="lg:col-span-1">

        <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div class="bg-gradient-to-br from-green-600 via-emerald-600 to-cyan-500 p-6 text-white">
            <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-2xl backdrop-blur">
              <i class="fa fa-shield-alt"></i>
            </div>

            <h3 class="mt-5 text-xl font-extrabold">
              User Access Management
            </h3>

            <p class="mt-2 text-sm leading-relaxed text-green-50">
              Pastikan role user sesuai dengan tanggung jawab dan level approval di sistem.
            </p>
          </div>

          <div class="space-y-4 p-5">

            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div class="flex items-start gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <i class="fa fa-user"></i>
                </div>

                <div>
                  <p class="font-bold text-slate-800">
                    Data Login
                  </p>
                  <p class="mt-1 text-sm text-slate-500">
                    Username dan password digunakan untuk masuk ke sistem.
                  </p>
                </div>
              </div>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div class="flex items-start gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <i class="fa fa-layer-group"></i>
                </div>

                <div>
                  <p class="font-bold text-slate-800">
                    Role Akses
                  </p>
                  <p class="mt-1 text-sm text-slate-500">
                    Role menentukan menu dan proses approval yang dapat digunakan.
                  </p>
                </div>
              </div>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div class="flex items-start gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-600">
                  <i class="fa fa-signature"></i>
                </div>

                <div>
                  <p class="font-bold text-slate-800">
                    Tanda Tangan
                  </p>
                  <p class="mt-1 text-sm text-slate-500">
                    File tanda tangan akan digunakan untuk dokumen approval.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>


        <!-- SELECTED ROLE PREVIEW -->
        <div
          v-if="selectedRole"
          class="mt-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <p class="text-xs font-extrabold uppercase tracking-wide text-slate-400">
            Role Terpilih
          </p>

          <div class="mt-3 flex items-center gap-3">
            <div
              class="flex h-12 w-12 items-center justify-center rounded-2xl border"
              :class="selectedRole.class"
            >
              <i class="fa" :class="selectedRole.icon"></i>
            </div>

            <div>
              <p class="font-extrabold text-slate-800">
                {{ selectedRole.label }}
              </p>
              <p class="text-sm text-slate-500">
                {{ selectedRole.desc }}
              </p>
            </div>
          </div>
        </div>

      </div>


      <!-- FORM CARD -->
      <div class="lg:col-span-2">

        <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

          <!-- CARD HEADER -->
          <div class="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white p-6">
            <div class="flex items-center justify-between gap-4">

              <div>
                <h3 class="text-lg font-extrabold text-slate-800">
                  Form Tambah User
                </h3>

                <p class="mt-1 text-sm text-slate-500">
                  Lengkapi data berikut untuk menambahkan user baru.
                </p>
              </div>

              <div class="hidden rounded-full border border-green-100 bg-green-50 px-3 py-1 text-xs font-bold text-green-700 md:inline-flex">
                New Account
              </div>

            </div>
          </div>


          <!-- BODY -->
          <div class="p-6">

            <!-- ALERT ERROR -->
            <Transition name="alert-slide">
              <div
                v-if="error"
                class="mb-5 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
              >
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100">
                  <i class="fa fa-exclamation-circle"></i>
                </div>

                <div>
                  <p class="font-extrabold">
                    Proses gagal
                  </p>
                  <p class="mt-0.5">
                    {{ error }}
                  </p>
                </div>
              </div>
            </Transition>


            <!-- ALERT SUCCESS -->
            <Transition name="alert-slide">
              <div
                v-if="success"
                class="mb-5 flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50 p-4 text-sm text-green-700"
              >
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-100">
                  <i class="fa fa-check-circle"></i>
                </div>

                <div>
                  <p class="font-extrabold">
                    Berhasil
                  </p>
                  <p class="mt-0.5">
                    {{ success }}
                  </p>
                </div>
              </div>
            </Transition>


            <form @submit.prevent="saveUser" class="space-y-6">

              <!-- ACCOUNT SECTION -->
              <div>
                <div class="mb-4 flex items-center gap-2">
                  <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <i class="fa fa-user"></i>
                  </span>

                  <div>
                    <h4 class="font-extrabold text-slate-800">
                      Informasi Akun
                    </h4>
                    <p class="text-xs text-slate-400">
                      Data utama untuk akses login.
                    </p>
                  </div>
                </div>

                <!-- USERNAME -->
                <div>
                  <label class="mb-2 block text-sm font-bold text-slate-700">
                    Username
                  </label>

                  <div class="relative">
                    <i class="fa fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>

                    <input
                      v-model="username"
                      type="text"
                      placeholder="Masukkan username"
                      autocomplete="username"
                      class="h-13 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 pl-11 text-sm font-semibold text-slate-700 outline-none transition focus:border-green-400 focus:ring-4 focus:ring-green-100"
                    />
                  </div>
                </div>
              </div>


              <!-- ROLE SECTION -->
              <div>
                <div class="mb-4 flex items-center gap-2">
                  <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                    <i class="fa fa-layer-group"></i>
                  </span>

                  <div>
                    <h4 class="font-extrabold text-slate-800">
                      Role User
                    </h4>
                    <p class="text-xs text-slate-400">
                      Pilih level akses user di sistem.
                    </p>
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-3 md:grid-cols-2">

                  <button
                    v-for="item in roleOptions"
                    :key="item.value"
                    type="button"
                    @click="setRole(item.value)"
                    class="rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    :class="role === item.value
                      ? `${item.class} ring-2 ring-offset-2 ring-green-400`
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'"
                  >
                    <div class="flex items-start gap-3">
                      <div
                        class="flex h-11 w-11 items-center justify-center rounded-xl border"
                        :class="role === item.value ? item.class : 'border-slate-200 bg-slate-50 text-slate-500'"
                      >
                        <i class="fa" :class="item.icon"></i>
                      </div>

                      <div class="flex-1">
                        <div class="flex items-center justify-between gap-2">
                          <p class="font-extrabold">
                            {{ item.label }}
                          </p>

                          <i
                            v-if="role === item.value"
                            class="fa fa-check-circle text-green-600"
                          ></i>
                        </div>

                        <p class="mt-1 text-xs opacity-80">
                          {{ item.desc }}
                        </p>
                      </div>
                    </div>
                  </button>

                </div>
              </div>


              <!-- PASSWORD SECTION -->
              <div>
                <div class="mb-4 flex items-center gap-2">
                  <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-red-100 text-red-600">
                    <i class="fa fa-lock"></i>
                  </span>

                  <div>
                    <h4 class="font-extrabold text-slate-800">
                      Keamanan Login
                    </h4>
                    <p class="text-xs text-slate-400">
                      Gunakan password yang aman untuk user.
                    </p>
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-4 md:grid-cols-2">

                  <!-- PASSWORD -->
                  <div>
                    <label class="mb-2 block text-sm font-bold text-slate-700">
                      Password
                    </label>

                    <div class="relative">
                      <i class="fa fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>

                      <input
                        v-model="password"
                        :type="showPassword ? 'text' : 'password'"
                        placeholder="Masukkan password"
                        autocomplete="new-password"
                        class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 pl-11 pr-12 text-sm font-semibold text-slate-700 outline-none transition focus:border-green-400 focus:ring-4 focus:ring-green-100"
                      />

                      <button
                        type="button"
                        @click="showPassword = !showPassword"
                        class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                      >
                        <i
                          class="fa"
                          :class="showPassword ? 'fa-eye-slash' : 'fa-eye'"
                        ></i>
                      </button>
                    </div>

                    <div class="mt-3">
                      <div class="mb-1 flex items-center justify-between text-xs">
                        <span class="font-semibold text-slate-400">
                          Kekuatan Password
                        </span>

                        <span
                          class="font-extrabold"
                          :class="passwordStrength.textClass"
                        >
                          {{ passwordStrength.label }}
                        </span>
                      </div>

                      <div class="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          class="h-full rounded-full transition-all duration-300"
                          :class="passwordStrength.class"
                          :style="{ width: passwordStrength.width }"
                        ></div>
                      </div>
                    </div>
                  </div>


                  <!-- PASSWORD CONFIRM -->
                  <div>
                    <label class="mb-2 block text-sm font-bold text-slate-700">
                      Konfirmasi Password
                    </label>

                    <div class="relative">
                      <i class="fa fa-key absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>

                      <input
                        v-model="password_confirm"
                        :type="showPasswordConfirm ? 'text' : 'password'"
                        placeholder="Ulangi password"
                        autocomplete="new-password"
                        class="w-full rounded-2xl border bg-white px-4 py-3 pl-11 pr-12 text-sm font-semibold text-slate-700 outline-none transition focus:ring-4"
                        :class="password_confirm && !passwordMatch
                          ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                          : 'border-slate-200 focus:border-green-400 focus:ring-green-100'"
                      />

                      <button
                        type="button"
                        @click="showPasswordConfirm = !showPasswordConfirm"
                        class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                      >
                        <i
                          class="fa"
                          :class="showPasswordConfirm ? 'fa-eye-slash' : 'fa-eye'"
                        ></i>
                      </button>
                    </div>

                    <p
                      v-if="password_confirm && !passwordMatch"
                      class="mt-2 text-xs font-bold text-red-500"
                    >
                      <i class="fa fa-exclamation-circle mr-1"></i>
                      Password tidak sama
                    </p>

                    <p
                      v-else-if="password_confirm && passwordMatch"
                      class="mt-2 text-xs font-bold text-green-600"
                    >
                      <i class="fa fa-check-circle mr-1"></i>
                      Password cocok
                    </p>
                  </div>

                </div>
              </div>


              <!-- SIGNATURE SECTION -->
              <div>
                <div class="mb-4 flex items-center gap-2">
                  <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-green-100 text-green-600">
                    <i class="fa fa-signature"></i>
                  </span>

                  <div>
                    <h4 class="font-extrabold text-slate-800">
                      Tanda Tangan Digital
                    </h4>
                    <p class="text-xs text-slate-400">
                      Opsional, format PNG atau JPG maksimal 2MB.
                    </p>
                  </div>
                </div>

                <div
                  class="rounded-3xl border-2 border-dashed p-5 transition"
                  :class="dragActive
                    ? 'border-green-400 bg-green-50'
                    : 'border-slate-200 bg-slate-50 hover:border-green-300 hover:bg-green-50/40'"
                  @dragover.prevent="dragActive = true"
                  @dragleave.prevent="dragActive = false"
                  @drop.prevent="handleDrop"
                >

                  <div v-if="!ttdPreview" class="text-center">

                    <div class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-green-600 shadow-sm">
                      <i class="fa fa-cloud-upload-alt text-xl"></i>
                    </div>

                    <p class="font-extrabold text-slate-700">
                      Upload tanda tangan
                    </p>

                    <p class="mt-1 text-sm text-slate-400">
                      Drag & drop file ke sini atau pilih dari komputer.
                    </p>

                    <button
                      type="button"
                      @click="fileInputRef?.click()"
                      class="mt-4 rounded-2xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-green-700"
                    >
                      Pilih File
                    </button>

                    <input
                      ref="fileInputRef"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      class="hidden"
                      @change="handleFile"
                    />

                  </div>


                  <div v-else class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                    <div class="flex items-center gap-4">
                      <div class="flex h-24 w-40 items-center justify-center rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                        <img
                          :src="ttdPreview"
                          class="max-h-full max-w-full object-contain"
                          alt="Preview tanda tangan"
                        />
                      </div>

                      <div>
                        <p class="font-extrabold text-slate-800">
                          {{ ttd?.name }}
                        </p>

                        <p class="mt-1 text-sm text-slate-400">
                          {{ ttd ? (ttd.size / 1024).toFixed(1) : 0 }} KB
                        </p>

                        <p class="mt-2 inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                          <i class="fa fa-check-circle"></i>
                          File siap diupload
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      @click="removeTtd"
                      class="rounded-2xl bg-red-50 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-100"
                    >
                      <i class="fa fa-trash mr-1"></i>
                      Hapus
                    </button>

                  </div>

                </div>
              </div>


              <!-- ACTION BUTTON -->
              <div class="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">

                <router-link
                  to="/users"
                  class="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-200"
                >
                  <i class="fa fa-arrow-left"></i>
                  Batal
                </router-link>

                <button
                  type="submit"
                  :disabled="!isFormValid"
                  class="inline-flex items-center justify-center gap-2 rounded-2xl bg-green-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-green-700 hover:shadow-md disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                >
                  <i
                    class="fa"
                    :class="loading ? 'fa-spinner fa-spin' : 'fa-save'"
                  ></i>

                  {{ loading ? 'Menyimpan...' : 'Simpan User' }}
                </button>

              </div>

            </form>

          </div>

        </div>

      </div>

    </div>

  </div>
</template>

 