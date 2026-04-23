<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps({
  exercise: {
    type: Object,
    required: true
  }
})

const isSubstituting = ref(false)
const substitutes = ref([])
const showSubstitutes = ref(false)

async function findSubstitute() {
  if (showSubstitutes.value) {
    showSubstitutes.value = false
    return
  }
  
  isSubstituting.value = true
  try {
    const data = await $fetch(`/api/substitute?id=${props.exercise.id}`)
    substitutes.value = data
    showSubstitutes.value = true
  } catch (e) {
    console.error(e)
  } finally {
    isSubstituting.value = false
  }
}
</script>

<template>
  <div class="group relative bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden hover:border-primary-500/50 transition-all duration-300 hover:shadow-[0_0_30px_-5px_rgba(var(--color-primary-500),0.15)] flex flex-col h-full">
    <div class="p-6 flex-1 flex flex-col">
      <h3 class="font-bold text-xl text-white mb-1 group-hover:text-primary-400 transition-colors">{{ exercise.name }}</h3>
      <div class="flex items-center gap-2 text-sm text-neutral-400 mb-4 font-medium">
        <span class="i-lucide-dumbbell w-4 h-4 text-primary-500"></span>
        {{ exercise.equipment.name }}
      </div>

      <!-- Substitution Functionality -->
      <div class="mb-4">
        <button @click="findSubstitute" :disabled="isSubstituting" class="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors">
          <span v-if="isSubstituting" class="i-lucide-loader-2 w-3 h-3 animate-spin"></span>
          <span v-else class="i-lucide-refresh-cw w-3 h-3"></span>
          {{ showSubstitutes ? 'Tutup Alternatif' : 'Cari Alternatif Alat' }}
        </button>
        
        <!-- Substitute Results Dropdown -->
        <div v-if="showSubstitutes" class="mt-2 p-3 bg-neutral-950 rounded-xl border border-dashed border-neutral-700 animate-in fade-in slide-in-from-top-2">
          <p class="text-[10px] text-neutral-500 uppercase font-bold tracking-wider mb-2">Latihan Pengganti (Otot Sama):</p>
          <div v-if="substitutes.length === 0" class="text-xs text-neutral-400 italic">
            Tidak ada alternatif alat lain.
          </div>
          <div v-else class="space-y-2">
            <div v-for="sub in substitutes" :key="sub.id" class="flex items-center justify-between group/sub hover:bg-neutral-900 p-1.5 rounded cursor-pointer">
              <span class="text-xs font-medium text-white group-hover/sub:text-primary-400 truncate pr-2">{{ sub.name }}</span>
              <span class="text-[10px] px-1.5 py-0.5 rounded bg-primary-500/10 text-primary-400 shrink-0">{{ sub.equipment.name }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-auto">
        <!-- Semantic explanation badge -->
        <div class="bg-neutral-950/60 rounded-xl p-4 border border-neutral-800/80 group-hover:bg-neutral-950 transition-colors">
          <div class="text-[10px] text-neutral-500 uppercase tracking-widest mb-3 font-bold flex items-center gap-1.5">
            <span class="i-lucide-braces w-3 h-3"></span> Rute Anatomi
          </div>
          
          <div class="flex flex-col gap-2.5">
            <div class="flex items-center gap-3">
              <span class="text-white text-xs font-medium w-[4.5rem]">Bag. Tubuh</span>
              <div class="flex-1 h-px bg-neutral-800"></div>
              <span class="px-2 py-0.5 rounded text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">{{ exercise.specificMuscle.group.category.name }}</span>
            </div>
            
            <div class="flex items-center gap-3">
              <span class="text-white text-xs font-medium w-[4.5rem]">Grup Otot</span>
              <div class="flex-1 h-px bg-neutral-800"></div>
              <span class="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{{ exercise.specificMuscle.group.name }}</span>
            </div>
            
            <div class="flex items-center gap-3">
              <span class="text-white text-xs font-medium w-[4.5rem]">Titik Sub</span>
              <div class="flex-1 h-px bg-neutral-800"></div>
              <span class="px-2 py-0.5 rounded text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">{{ exercise.specificMuscle.name }}</span>
            </div>
          </div>
        </div>
        
        <div class="mt-4 flex items-center gap-2">
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-white text-black">{{ exercise.workoutDay.name }}</span>
        </div>
      </div>
    </div>
    
    <div class="h-1 w-full bg-gradient-to-r from-neutral-800 via-neutral-700 to-neutral-800 group-hover:from-primary-600 group-hover:via-indigo-500 group-hover:to-primary-600 transition-colors duration-500"></div>
  </div>
</template>
