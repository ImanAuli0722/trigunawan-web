<template>
  <div class="min-h-screen bg-white">

    <!-- NAVBAR -->
    <header class="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        <!-- BRAND -->
        <router-link to="/" class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white font-extrabold shadow">
            TG
          </div>

          <div>
            <h1 class="text-sm font-extrabold text-slate-800">
              Trigunawan
            </h1>
            <p class="text-xs text-slate-400">
              Circular Kniting, Dyeing & Finishing
            </p>
          </div>
        </router-link>

        <!-- MENU -->
        <nav class="hidden items-center gap-6 md:flex">
          <router-link
            to="/"
            class="text-sm font-bold text-slate-600 hover:text-blue-600"
          >
            Home
          </router-link>

          <router-link
            to="/tentang"
            class="text-sm font-bold text-slate-600 hover:text-blue-600"
          >
            Tentang
          </router-link>

          <router-link
            to="/kontak"
            class="text-sm font-bold text-slate-600 hover:text-blue-600"
          >
            Contact Kami
          </router-link>
        </nav>

        <!-- LOGIN BUTTON -->
        <router-link
          to="/login"
          class="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
        >
          Login
        </router-link>

      </div>
    </header>


    <!-- CONTENT -->
    <main>
      <router-view />
    </main>


    <!-- FOOTER -->
    <footer class="border-t border-slate-200 bg-slate-50">
      <div class="mx-auto max-w-7xl px-6 py-6 text-center text-sm text-slate-500">
        © {{ new Date().getFullYear() }} PT Trigunawan. All rights reserved.
      </div>
    </footer>

  </div>
</template>