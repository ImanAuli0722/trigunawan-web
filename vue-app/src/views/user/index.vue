<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'

const users = ref([])
const loading = ref(false)
const errorMessage = ref('')

const search = ref('')
const roleFilter = ref('all')

const showDeleteModal = ref(false)
const selectedUser = ref(null)
const deletingId = ref(null)
const baseURL = api.defaults.baseURL


// Ambil data user
const getUsers = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    const res = await api.get('/api/users')
    users.value = Array.isArray(res.data) ? res.data : []
  } catch (err) {
    console.error(err)
    errorMessage.value = 'Gagal mengambil data user'
  } finally {
    loading.value = false
  }
}

// URL tanda tangan
const signatureUrl = (fileName) => {
  if (!fileName) return ''
  return `${baseURL}/ttd/${fileName}`
}

// Filter user
const filteredUsers = computed(() => {
  return users.value.filter((user) => {
    const keyword = search.value.toLowerCase().trim()

    const matchSearch =
      user.username?.toLowerCase().includes(keyword) ||
      user.role?.toLowerCase().includes(keyword)

    const matchRole =
      roleFilter.value === 'all' || user.role === roleFilter.value

    return matchSearch && matchRole
  })
})

// List role unik
const roleOptions = computed(() => {
  const roles = users.value.map(user => user.role).filter(Boolean)
  return [...new Set(roles)]
})

// Statistik
const totalUsers = computed(() => users.value.length)

const totalWithSignature = computed(() => {
  return users.value.filter(user => user.tanda_tangan).length
})

const totalWithoutSignature = computed(() => {
  return users.value.filter(user => !user.tanda_tangan).length
})

// Warna badge role
const roleClass = (role) => {
  switch (role) {
    case 'admin':
      return 'bg-red-50 text-red-700 ring-red-100'

    case 'supervisor':
      return 'bg-amber-50 text-amber-700 ring-amber-100'

    case 'manager':
      return 'bg-blue-50 text-blue-700 ring-blue-100'

    case 'direktur':
      return 'bg-green-50 text-green-700 ring-green-100'

    default:
      return 'bg-slate-50 text-slate-700 ring-slate-100'
  }
}

// Label role
const roleLabel = (role) => {
  if (!role) return '-'
  return role.charAt(0).toUpperCase() + role.slice(1)
}

// Buka modal hapus
const confirmDelete = (user) => {
  selectedUser.value = user
  showDeleteModal.value = true
}

// Hapus user
const deleteUser = async () => {
  if (!selectedUser.value) return

  deletingId.value = selectedUser.value.id

  try {
    await api.delete(`/api/users/${selectedUser.value.id}`)

    users.value = users.value.filter(user => user.id !== selectedUser.value.id)

    showDeleteModal.value = false
    selectedUser.value = null
  } catch (err) {
    console.error(err)
    alert('Gagal hapus user')
  } finally {
    deletingId.value = null
  }
}

onMounted(() => {
  getUsers()
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 p-4 md:p-6">

    <!-- PAGE HEADER -->
    <div class="mb-6">
      <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div>
          <div class="flex items-center gap-3">
            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 shadow-sm">
              <i class="fa fa-users text-lg"></i>
            </div>

            <div>
              <h2 class="text-2xl font-extrabold text-slate-800">
                Data User
              </h2>

              <p class="mt-1 text-sm text-slate-500">
                Kelola akun pengguna, role akses, dan tanda tangan digital.
              </p>
            </div>
          </div>
        </div>

        <router-link
          to="/users_tambah"
          class="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md"
        >
          <i class="fa fa-plus"></i>
          Tambah User
        </router-link>

      </div>
    </div>


    <!-- SUMMARY CARDS -->
    <div class="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">

      <div class="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
              Total User
            </p>

            <h3 class="mt-2 text-3xl font-extrabold text-slate-800">
              {{ totalUsers }}
            </h3>
          </div>

          <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <i class="fa fa-users"></i>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
              Ada Tanda Tangan
            </p>

            <h3 class="mt-2 text-3xl font-extrabold text-green-600">
              {{ totalWithSignature }}
            </h3>
          </div>

          <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <i class="fa fa-signature"></i>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs font-bold uppercase tracking-wide text-slate-400">
              Belum Ada TTD
            </p>

            <h3 class="mt-2 text-3xl font-extrabold text-amber-600">
              {{ totalWithoutSignature }}
            </h3>
          </div>

          <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <i class="fa fa-exclamation-circle"></i>
          </div>
        </div>
      </div>

    </div>


    <!-- MAIN CARD -->
    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      <!-- CARD HEADER -->
      <div class="border-b border-slate-200 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 p-5 text-white">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <h3 class="text-lg font-extrabold">
              Manajemen User
            </h3>

            <p class="mt-1 text-sm text-blue-50">
              Daftar pengguna yang memiliki akses ke sistem.
            </p>
          </div>

          <div class="flex flex-col gap-2 sm:flex-row">

            <!-- Search -->
            <div class="relative">
              <i class="fa fa-search absolute left-4 top-1/2 -translate-y-1/2 text-blue-100"></i>

              <input
                v-model="search"
                type="text"
                placeholder="Cari username / role..."
                class="h-11 w-full rounded-xl border border-white/20 bg-white/15 pl-10 pr-4 text-sm text-white placeholder:text-blue-100 outline-none backdrop-blur transition focus:bg-white/20 sm:w-64"
              />
            </div>

            <!-- Filter Role -->
            <select
              v-model="roleFilter"
              class="h-11 rounded-xl border border-white/20 bg-white/15 px-4 text-sm font-semibold text-white outline-none backdrop-blur transition focus:bg-white/20"
            >
              <option value="all" class="text-slate-700">
                Semua Role
              </option>

              <option
                v-for="role in roleOptions"
                :key="role"
                :value="role"
                class="text-slate-700"
              >
                {{ roleLabel(role) }}
              </option>
            </select>

          </div>

        </div>
      </div>


      <!-- ERROR MESSAGE -->
      <div
        v-if="errorMessage"
        class="m-5 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-semibold text-red-700"
      >
        <i class="fa fa-exclamation-circle mr-2"></i>
        {{ errorMessage }}
      </div>


      <!-- TABLE AREA -->
      <div class="p-5">

        <!-- LOADING -->
        <div v-if="loading" class="space-y-3">

          <div
            v-for="i in 5"
            :key="i"
            class="h-16 animate-pulse rounded-2xl bg-slate-100"
          ></div>

        </div>


        <!-- TABLE -->
        <div v-else class="overflow-hidden rounded-2xl border border-slate-200">

          <div class="overflow-x-auto">

            <table class="w-full min-w-[900px] text-sm">

              <thead class="bg-slate-100 text-slate-600">
                <tr>
                  <th class="w-[70px] p-4 text-center text-xs font-extrabold uppercase tracking-wide">
                    No
                  </th>

                  <th class="p-4 text-center text-xs font-extrabold uppercase tracking-wide">
                    Username
                  </th>

                  <th class="p-4 text-center text-xs font-extrabold uppercase tracking-wide">
                    Role
                  </th>

                  <th class="p-4 text-center text-xs font-extrabold uppercase tracking-wide">
                    Tanda Tangan
                  </th>

                  <th class="w-[160px] p-4 text-center text-xs font-extrabold uppercase tracking-wide">
                    Aksi
                  </th>
                </tr>
              </thead>


              <tbody class="divide-y divide-slate-100 bg-white">

                <tr
                  v-for="(u, i) in filteredUsers"
                  :key="u.id"
                  class="transition hover:bg-blue-50/50"
                >

                  <!-- NO -->
                  <td class="p-4">
                    <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                      {{ i + 1 }}
                    </span>
                  </td>


                  <!-- USERNAME -->
                  <td class="p-4">
                    <div class="flex items-center gap-3">

                      <div class="relative">
                        <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-base font-extrabold text-white shadow-sm">
                          {{ u.username?.charAt(0)?.toUpperCase() || 'U' }}
                        </div>

                        <span class="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500"></span>
                      </div>

                      <div>
                        <div class="font-extrabold text-slate-800">
                          {{ u.username }}
                        </div>

                        <div class="mt-0.5 text-xs text-slate-400">
                          User ID: {{ u.id }}
                        </div>
                      </div>

                    </div>
                  </td>


                  <!-- ROLE -->
                  <td class="p-4">
                    <span
                      class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold ring-1"
                      :class="roleClass(u.role)"
                    >
                      <span class="h-2 w-2 rounded-full bg-current"></span>
                      {{ roleLabel(u.role) }}
                    </span>
                  </td>


                  <!-- TANDA TANGAN -->
                  <td class="p-4">

                    <div
                      v-if="u.tanda_tangan"
                      class="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2"
                    >
                      <div class="flex h-14 w-32 items-center justify-center rounded-xl bg-white p-2 shadow-sm">
                        <img
                          :src="signatureUrl(u.tanda_tangan)"
                          class="max-h-full max-w-full object-contain"
                          alt="Tanda tangan"
                        />
                      </div>

                      <div>
                        <div class="text-xs font-bold text-green-600">
                          Tersedia
                        </div>

                        <div class="mt-0.5 max-w-[140px] truncate text-xs text-slate-400">
                          {{ u.tanda_tangan }}
                        </div>
                      </div>
                    </div>

                    <div
                      v-else
                      class="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 ring-1 ring-amber-100"
                    >
                      <i class="fa fa-exclamation-circle"></i>
                      Belum upload
                    </div>

                  </td>


                  <!-- AKSI -->
                  <td class="p-4">

                    <div class="flex justify-center gap-2">

                      <!-- EDIT -->
                      <router-link
                        :to="`/users_edit/${u.id}`"
                        class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100 transition hover:bg-amber-500 hover:text-white"
                        title="Edit user"
                      >
                        <i class="fa fa-edit"></i>
                      </router-link>

                      <!-- HAPUS -->
                      <button
                        @click="confirmDelete(u)"
                        class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-100 transition hover:bg-red-600 hover:text-white"
                        title="Hapus user"
                      >
                        <i class="fa fa-trash"></i>
                      </button>

                    </div>

                  </td>

                </tr>


                <!-- EMPTY STATE -->
                <tr v-if="filteredUsers.length === 0">
                  <td colspan="5" class="p-12 text-center">

                    <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <i class="fa fa-user-slash text-2xl"></i>
                    </div>

                    <p class="font-extrabold text-slate-700">
                      Data user tidak ditemukan
                    </p>

                    <p class="mt-1 text-sm text-slate-400">
                      Coba ubah kata kunci pencarian atau filter role.
                    </p>

                  </td>
                </tr>

              </tbody>

            </table>

          </div>

        </div>

      </div>

    </div>


    <!-- DELETE CONFIRM MODAL -->
    <Transition name="modal-fade">
      <div
        v-if="showDeleteModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        @click.self="showDeleteModal = false"
      >

        <div class="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">

          <div class="bg-red-600 p-5 text-white">
            <div class="flex items-center gap-3">
              <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
                <i class="fa fa-trash"></i>
              </div>

              <div>
                <h3 class="text-lg font-extrabold">
                  Hapus User
                </h3>

                <p class="text-sm text-red-50">
                  Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>
            </div>
          </div>

          <div class="p-5">
            <p class="text-sm text-slate-600">
              Yakin ingin menghapus user berikut?
            </p>

            <div class="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div class="font-extrabold text-slate-800">
                {{ selectedUser?.username }}
              </div>

              <div class="mt-1 text-sm text-slate-500">
                Role: {{ roleLabel(selectedUser?.role) }}
              </div>
            </div>

            <div class="mt-5 flex justify-end gap-2">

              <button
                class="rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-200"
                @click="showDeleteModal = false"
                :disabled="deletingId"
              >
                Batal
              </button>

              <button
                class="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
                @click="deleteUser"
                :disabled="deletingId"
              >
                <i
                  class="fa"
                  :class="deletingId ? 'fa-spinner fa-spin' : 'fa-trash'"
                ></i>

                {{ deletingId ? 'Menghapus...' : 'Ya, Hapus' }}
              </button>

            </div>
          </div>

        </div>

      </div>
    </Transition>

  </div>
</template>