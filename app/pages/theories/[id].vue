<script setup lang="ts">
const route = useRoute()
const { data: theory, error } = await useFetch(`/api/theories/${route.params.id}`)
</script>

<template>
  <div>
    <UButton to="/theories" variant="ghost" icon="i-lucide-arrow-left" class="mb-6">Back to Archives</UButton>

    <div v-if="error || !theory" class="text-center py-20">
      <p class="text-xl text-red-400 mb-4">Theory Archive Not Found or Corrupted.</p>
    </div>

    <div v-else class="max-w-4xl mx-auto">
      <div class="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
        <div class="absolute top-0 right-0 p-8 opacity-10">
          <span class="i-lucide-fingerprint w-32 h-32"></span>
        </div>

        <div class="relative z-10">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-8 border-b border-neutral-800">
            <div>
              <h1 class="text-4xl md:text-5xl font-bold text-white mb-2">{{ theory.title }}</h1>
              <p class="text-xl text-primary-400 font-light">Proposed by: {{ theory.proponent }}</p>
            </div>
            <div class="text-right">
              <div class="inline-block bg-neutral-950 border border-neutral-800 rounded-xl px-6 py-4">
                <p class="text-xs text-neutral-500 uppercase tracking-widest mb-1">Evidence Score</p>
                <p class="text-4xl font-black text-white">{{ theory.evidenceScore }}<span class="text-lg text-neutral-600 font-normal">/10</span></p>
              </div>
            </div>
          </div>

          <div class="prose prose-invert max-w-none">
            <h3 class="text-xl font-semibold mb-4 text-neutral-200">Executive Summary</h3>
            <p class="text-lg text-neutral-300 leading-relaxed">{{ theory.summary }}</p>
          </div>
          
          <div class="mt-12 pt-8 border-t border-neutral-800">
            <UAlert title="Classified Status" description="This material is provided anonymously for theoretical research purposes only. Replication attempts are not advised." icon="i-lucide-triangle-alert" color="primary" variant="subtle" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
