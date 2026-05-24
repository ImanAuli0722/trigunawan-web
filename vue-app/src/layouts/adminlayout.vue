<script setup>
import Sidebar from '@/components/sidebar.vue'
import { useAutoLogout } from '@/composables/useAutoLogout'
useAutoLogout()
</script>

<template>
<div class="flex">

  <Sidebar />

  <div class="flex-1 bg-gray-50 min-h-screen p-6">
    <router-view />
  </div>

</div>
</template>