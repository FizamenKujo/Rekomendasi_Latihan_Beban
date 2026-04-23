<script setup lang="ts">
useHead({
  title: 'Rekomendasi Gym Semantik',
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  bodyAttrs: {
    class: 'bg-neutral-950 text-neutral-50'
  }
})
</script>

<template>
  <UApp>
    <div class="min-h-screen flex flex-col font-sans">
      <header class="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur sticky top-0 z-50">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="i-lucide-dumbbell w-8 h-8 text-primary-500"></span>
            <span class="font-bold text-xl tracking-tight text-white">Gym<span class="text-primary-500 font-light">Semantic</span></span>
          </div>
        </div>
      </header>

      <main class="flex-1 w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <NuxtPage />
      </main>

      <footer class="border-t border-neutral-800 bg-neutral-900 mt-auto">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between text-sm text-neutral-400">
          <p>Rekomendasi Fitness Semantik.</p>
          <p>&copy; {{ new Date().getFullYear() }} Prototipe GymSemantik</p>
        </div>
      </footer>
    </div>
  </UApp>
</template>

<style>
body {
  background-color: #030303;
  color: #fafafa;
}
</style>
