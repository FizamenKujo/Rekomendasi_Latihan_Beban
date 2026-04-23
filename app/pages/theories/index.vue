<script setup lang="ts">
const { data: theories } = await useFetch('/api/theories')

const searchQuery = ref('')
const sortOrder = ref('desc')

const filteredTheories = computed(() => {
  if (!theories.value) return []
  return theories.value
    .filter(t => t.title.toLowerCase().includes(searchQuery.value.toLowerCase()) || t.proponent.toLowerCase().includes(searchQuery.value.toLowerCase()))
    .sort((a, b) => sortOrder.value === 'desc' ? b.evidenceScore - a.evidenceScore : a.evidenceScore - b.evidenceScore)
})
</script>

<template>
  <div class="space-y-8">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-4xl font-bold text-white mb-2">Theoretical Archives</h1>
        <p class="text-neutral-400">Classified repository of antigravity proposals.</p>
      </div>
      
      <div class="flex gap-4 w-full md:w-auto">
        <UInput v-model="searchQuery" icon="i-lucide-search" placeholder="Search theories..." class="w-full md:w-64" />
        <USelect v-model="sortOrder" :options="[{ label: 'Highest Evidence', value: 'desc' }, { label: 'Lowest Evidence', value: 'asc' }]" />
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <UCard v-for="theory in filteredTheories" :key="theory.id" class="bg-neutral-900 border-neutral-800 hover:border-primary-500/30 transition-all cursor-pointer" @click="$router.push(`/theories/${theory.id}`)">
        <template #header>
          <div class="flex justify-between items-start">
            <h3 class="font-bold text-lg">{{ theory.title }}</h3>
            <div class="flex flex-col items-end">
              <UBadge :color="theory.evidenceScore > 5 ? 'primary' : 'neutral'">{{ theory.evidenceScore }}/10</UBadge>
              <span class="text-[10px] text-neutral-500 mt-1 uppercase tracking-wider">Evidence Rating</span>
            </div>
          </div>
        </template>
        
        <p class="text-sm text-neutral-400 mb-4">
          <span class="font-semibold text-neutral-300">Proponent:</span> {{ theory.proponent }}
        </p>
        <p class="text-sm text-neutral-500 line-clamp-2">{{ theory.summary }}</p>
      </UCard>
    </div>
  </div>
</template>
