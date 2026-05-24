<script setup>
// tidak perlu import layout di sini
</script>

<template>
  <div class="app-wrapper">

    <router-view v-slot="{ Component }">
      <transition
        mode="out-in"
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="opacity-0 translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <component :is="Component" />
      </transition>
    </router-view>

  </div>
</template>

<style>
/* GLOBAL RESET */
body {
  margin: 0;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  background: #f1f5f9;
}

/* WRAPPER */
.app-wrapper {
  min-height: 100vh;
}
</style>