<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'

const { data: options } = await useFetch('/api/options')

useHead({
  script: [
    { src: 'https://unpkg.com/vis-network/standalone/umd/vis-network.min.js' }
  ]
})

// Ref elements for filters
const selectedEquipment = ref()
const selectedCategory = ref()
const selectedGroup = ref()
const selectedMuscle = ref()
const selectedDay = ref()

const equipmentOptions = computed(() => options.value?.equipment || [])
const categoryOptions = computed(() => options.value?.categories || [])
const workoutDayOptions = computed(() => options.value?.workoutDays || [])

const groupOptions = computed(() => {
  if (!selectedCategory.value) return []
  const category = options.value?.categories.find(c => c.id === selectedCategory.value)
  return category?.groups || []
})

const specificMuscleOptions = computed(() => {
  if (!selectedGroup.value) return []
  let group;
  if (selectedCategory.value) {
    const category = options.value?.categories.find(c => c.id === selectedCategory.value)
    group = category?.groups.find(g => g.id === selectedGroup.value)
  } else {
    for (const cat of (options.value?.categories || [])) {
      group = cat.groups.find(g => g.id === selectedGroup.value)
      if (group) break
    }
  }
  return group?.muscles || []
})

watch(selectedCategory, () => {
  selectedGroup.value = undefined
  selectedMuscle.value = undefined
})

watch(selectedGroup, () => {
  selectedMuscle.value = undefined
})

const exercises = ref([])
const pending = ref(false)
const searchQuery = ref('')
const isSemanticSearching = ref(false)

// Graph Modal Logic
const showGraphModal = ref(false)
const isLoadingGraph = ref(false)

async function openGraphModal() {
  showGraphModal.value = true
  isLoadingGraph.value = true
  try {
    const data = await $fetch('/api/graph-data')
    setTimeout(() => {
      const container = document.getElementById('vis-network-container')
      if (container) {
        const visOptions = {
          nodes: {  shape: 'dot', size: 16, font: { color: '#ffffff' } },
          edges: { font: { color: '#888888', size: 10, align: 'middle' }, color: '#444444', arrows: 'to' },
          physics: { stabilization: false, barnesHut: { springLength: 200 } }
        }
        // @ts-ignore
        new vis.Network(container, data, visOptions)
      }
      isLoadingGraph.value = false
    }, 200)
  } catch (err) { 
    console.error(err) 
    isLoadingGraph.value = false
  }
}

async function performSemanticSearch() {
  if (!searchQuery.value) return
  isSemanticSearching.value = true
  pending.value = true
  try {
    const data = await $fetch('/api/search', {
      method: 'POST',
      body: { q: searchQuery.value }
    })
    
    selectedEquipment.value = data.detected?.equipmentId
    selectedDay.value = data.detected?.workoutDayId
    selectedCategory.value = data.detected?.categoryId
    
    setTimeout(() => {
      selectedGroup.value = data.detected?.groupId
      setTimeout(() => {
        selectedMuscle.value = data.detected?.specificMuscleId
      }, 50)
    }, 50)
    
    if (!data.detected?.equipmentId && !data.detected?.categoryId && !data.detected?.workoutDayId && !data.detected?.groupId && !data.detected?.specificMuscleId) {
       exercises.value = data.exercises
    }
  } catch (err) {
    console.error(err)
  } finally {
    isSemanticSearching.value = false
    pending.value = false
  }
}

async function fetchRecommendations() {
  pending.value = true
  try {
    const data = await $fetch('/api/recommend', {
      method: 'POST',
      body: {
        equipmentId: selectedEquipment.value,
        categoryId: selectedCategory.value,
        groupId: selectedGroup.value,
        specificMuscleId: selectedMuscle.value,
        workoutDayId: selectedDay.value
      }
    })
    exercises.value = data
  } catch (err) {
    console.error(err)
  } finally {
    pending.value = false
  }
}

watch([selectedEquipment, selectedCategory, selectedGroup, selectedMuscle, selectedDay], () => {
  fetchRecommendations()
}, { deep: true })

onMounted(() => {
  fetchRecommendations()
})

const complementarySugg = computed(() => {
  if (exercises.value.length === 0) return null
  
  const counts = {}
  exercises.value.forEach(ex => {
    const day = ex.workoutDay.name
    counts[day] = (counts[day] || 0) + 1
  })
  
  let majorityDay = null
  let max = 0
  for (const day in counts) {
    if (counts[day] > max) { max = counts[day]; majorityDay = day }
  }

  // Jika mayoritas bukan keseluruhan data, barulah beri saran.
  if (majorityDay === 'Push Day') {
     return { text: "💡 Saran Semantik (Kolinearitas): Otot penunjang Push Day Anda adalah Triceps & Bahu. Temukan di sini.", filter: "Push Day" }
  } else if (majorityDay === 'Pull Day') {
     return { text: "💡 Saran Semantik (Kolinearitas): Maksimalkan rutinitas Pull Anda dengan menyertakan Biceps.", filter: "Pull Day" }
  } else if (majorityDay === 'Leg & Core Day') {
     return { text: "💡 Saran Semantik (Kolinearitas): Lengkapi latihan Kaki bagian bawah Anda dengan pembentukan Core (Perut).", filter: "Leg & Core Day" }
  }
  return null
})

function applyComplementaryFilter(dayName) {
  const day = workoutDayOptions.value.find(d => d.name === dayName)
  if (day) {
    selectedEquipment.value = undefined
    selectedCategory.value = undefined
    selectedGroup.value = undefined
    selectedMuscle.value = undefined
    selectedDay.value = day.id
  }
}
</script>

<template>
  <div class="space-y-12 pb-20 relative">
    
    <!-- Graph Modal Fullscreen -->
    <Teleport to="body">
      <div v-if="showGraphModal" class="fixed inset-0 z-[100] flex flex-col bg-neutral-950/90 backdrop-blur-md">
        <div class="flex items-center justify-between p-6 border-b border-neutral-800">
          <div>
            <h2 class="text-2xl font-bold text-white flex items-center gap-2">
              <span class="i-lucide-network w-6 h-6 text-primary-500"></span> 
              Visualisasi Jaring Ontologi Semantik
            </h2>
            <p class="text-neutral-400 text-sm mt-1">Anda bisa menarik (drag) lingkaran (node) untuk melihat hubungan elastisnya.</p>
          </div>
          <button @click="showGraphModal = false" class="p-2 bg-neutral-900 border border-neutral-700 hover:bg-neutral-800 text-white rounded-xl transition-all">
            <span class="i-lucide-x w-6 h-6"></span>
          </button>
        </div>
        
        <div class="flex-1 relative">
          <div v-if="isLoadingGraph" class="absolute inset-0 flex items-center justify-center flex-col gap-4">
            <span class="i-lucide-loader-2 w-10 h-10 text-primary-500 animate-spin"></span>
            <p class="text-primary-400 animate-pulse">Menelaah himpunan semesta database...</p>
          </div>
          <div id="vis-network-container" class="w-full h-full"></div>
        </div>
      </div>
    </Teleport>

    <!-- Header / Actions -->
    <div class="flex justify-end">
      <button @click="openGraphModal" class="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-primary-500/20 text-primary-400 rounded-xl font-bold transition-all shadow-[0_0_20px_-5px_rgba(var(--color-primary-500),0.3)] flex items-center gap-2">
        <span class="i-lucide-presentation w-5 h-5"></span> Lihat Peta Semantik 🌐
      </button>
    </div>

    <!-- Hero Section -->
    <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 to-black border border-neutral-800 p-8 sm:p-12 mt-4">
      <div class="relative z-10 max-w-3xl">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm font-medium mb-6">
           <span class="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></span>
           Mesin Pencari Jodoh Semantik V3 (Ultimate AI)
        </div>
        <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
          Ontologi Anatomi<br />
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-indigo-400">Rekomendasi Latihan</span>
        </h1>
        <p class="text-lg text-neutral-400">
           Telusuri dari sekadar "Hari Dada" hingga spesifik ke struktur otot Triceps Long Head. 
        </p>

        <!-- Semantic Search Bar Ala Google -->
        <form @submit.prevent="performSemanticSearch" class="mt-8 relative group max-w-2xl">
          <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <span class="i-lucide-search w-6 h-6 text-neutral-500 group-focus-within:text-primary-500 transition-colors"></span>
          </div>
          <input 
            v-model="searchQuery"
            type="text" 
            class="block w-full pl-12 pr-32 py-4 bg-neutral-900/80 border border-neutral-700 rounded-2xl text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all shadow-xl backdrop-blur-sm text-lg" 
            placeholder="Ketik: 'paha belakang dengan barbel'..."
          >
          <div class="absolute inset-y-0 right-2 flex items-center">
            <button type="submit" :disabled="isSemanticSearching" class="px-6 py-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors flex items-center gap-2">
              <span v-if="isSemanticSearching" class="i-lucide-loader-2 w-5 h-5 animate-spin"></span>
              Cari
            </button>
          </div>
        </form>
      </div>
      <div class="absolute right-0 top-0 -mr-32 -mt-32 w-96 h-96 rounded-full bg-primary-500/10 blur-[100px] pointer-events-none"></div>
    </div>

    <!-- Smart Filter Dashboard -->
    <div class="bg-neutral-900/50 backdrop-blur-xl border border-neutral-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-bold flex items-center gap-2">
          <span class="i-lucide-sliders-horizontal w-5 h-5 text-neutral-400"></span>
          Filter Semantik Berlapis
        </h2>
        <button @click="selectedEquipment=undefined;selectedCategory=undefined;selectedGroup=undefined;selectedMuscle=undefined;selectedDay=undefined;searchQuery='';" class="text-sm text-neutral-500 hover:text-white transition-colors">
          Setel Ulang Semua
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 tracking-wide">
        <!-- Equipment -->
        <div class="space-y-2">
          <label class="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Alat</label>
          <select v-model="selectedEquipment" class="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all appearance-none">
            <option :value="undefined">Semua</option>
            <option v-for="eq in equipmentOptions" :key="eq.id" :value="eq.id">{{ eq.name }}</option>
          </select>
        </div>
        
        <!-- Workout Day -->
        <div class="space-y-2">
          <label class="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Sesi Hari</label>
          <select v-model="selectedDay" class="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all appearance-none">
            <option :value="undefined">Kapan Saja</option>
            <option v-for="day in workoutDayOptions" :key="day.id" :value="day.id">{{ day.name }}</option>
          </select>
        </div>

        <!-- Target Category -->
        <div class="space-y-2">
          <label class="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Bagian Tubuh</label>
          <select v-model="selectedCategory" class="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all appearance-none">
            <option :value="undefined">Semua</option>
            <option v-for="cat in categoryOptions" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
        </div>

        <!-- Muscle Group -->
        <div class="space-y-2">
          <label class="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Grup Otot</label>
          <select v-model="selectedGroup" :disabled="!selectedCategory && groupOptions.length === 0" class="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all appearance-none disabled:opacity-50 disabled:cursor-not-allowed">
            <option :value="undefined">Semua Grup</option>
            <option v-for="grp in groupOptions" :key="grp.id" :value="grp.id">{{ grp.name }}</option>
          </select>
        </div>

        <!-- Specific Muscle -->
        <div class="space-y-2">
          <label class="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Otot Sub-Spesifik</label>
          <select v-model="selectedMuscle" :disabled="!selectedGroup && specificMuscleOptions.length === 0" class="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all appearance-none disabled:opacity-50 disabled:cursor-not-allowed">
            <option :value="undefined">Semua Target</option>
            <option v-for="mus in specificMuscleOptions" :key="mus.id" :value="mus.id">{{ mus.name }}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Recommendations Core -->
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 class="text-2xl font-bold flex items-center gap-3">
          Rekomendasi Latihan 
          <span class="flex items-center justify-center w-8 h-8 rounded-full bg-neutral-800 text-sm font-semibold border border-neutral-700">
            {{ exercises.length }}
          </span>
        </h2>
        <div v-if="pending" class="flex flex-row items-center gap-2 text-primary-500 text-sm font-medium">
          <span class="i-lucide-loader-2 w-4 h-4 animate-spin"></span> Memproses...
        </div>
      </div>

      <!-- Complementary Recommendation Chip -->
      <button 
        v-if="complementarySugg" 
        @click="applyComplementaryFilter(complementarySugg.filter)" 
        class="w-full text-left bg-gradient-to-r from-primary-900/40 to-indigo-900/20 border border-primary-500/30 rounded-xl p-4 hover:border-primary-500 hover:from-primary-900/60 transition-all cursor-pointer group"
      >
        <span class="text-sm font-semibold text-primary-300 group-hover:text-primary-400">{{ complementarySugg.text }}</span>
        <span class="block text-xs mt-1 text-primary-500/80">Klik untuk menyaring otomatis ke sesi pelengkap ini &rarr;</span>
      </button>

      <div v-if="exercises.length === 0 && !pending" class="relative group mt-8">
        <div class="absolute -inset-1 bg-gradient-to-r from-red-500/20 to-orange-500/20 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
        <div class="relative bg-neutral-900 border border-neutral-800 rounded-2xl p-12 text-center">
          <span class="i-lucide-target w-16 h-16 text-neutral-600 mx-auto mb-4 block"></span>
          <h3 class="text-xl font-bold text-white mb-2">Tidak Ada Hasil</h3>
          <p class="text-neutral-400 max-w-md mx-auto">Kriteria semantik Anda terlalu ketat. Coba longgarkan batasan Anda untuk menemukan latihan yang cocok.</p>
        </div>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ExerciseCard 
          v-for="ex in exercises" 
          :key="ex.id" 
          :exercise="ex" 
        />
      </div>
    </div>
  </div>
</template>
