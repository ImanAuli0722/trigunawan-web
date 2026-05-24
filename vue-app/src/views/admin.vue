<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const dataKontak = ref([])

const getData = async () => {
  const res = await axios.get('http://localhost:3000/api/kontak')
  dataKontak.value = res.data
}

onMounted(() => {
  getData()
})
</script>

<template>
  <div class="p-10">
    <h1 class="text-3xl font-bold mb-6">Data Kontak Client</h1>

    <div class="overflow-x-auto">
      <table class="w-full border rounded-lg overflow-hidden">
        <thead class="bg-blue-600 text-white">
          <tr>
            <th class="p-3">Nama</th>
            <th>Email</th>
            <th>HP</th>
            <th>Pesan</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="item in dataKontak" :key="item.id" class="border-b hover:bg-gray-50">
            <td class="p-3">{{ item.nama }}</td>
            <td>{{ item.email }}</td>
            <td>{{ item.hp }}</td>
            <td>{{ item.pesan }}</td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
</template>