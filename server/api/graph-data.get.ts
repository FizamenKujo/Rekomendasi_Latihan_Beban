import prisma from '../utils/prisma'

export default defineEventHandler(async () => {
  const [categories, groups, muscles, equipment, exercises] = await Promise.all([
    prisma.bodyCategory.findMany(),
    prisma.muscleGroup.findMany(),
    prisma.specificMuscle.findMany(),
    prisma.equipment.findMany(),
    prisma.exercise.findMany()
  ])

  const nodes = []
  const edges = []

  // Kategori (Root Nodes)
  for (const c of categories) {
    nodes.push({ id: `cat_${c.id}`, label: c.name, group: 'category', value: 30 })
  }

  // Grup Otot
  for (const g of groups) {
    nodes.push({ id: `grp_${g.id}`, label: g.name, group: 'muscleGroup', value: 20 })
    edges.push({ from: `cat_${g.categoryId}`, to: `grp_${g.id}`, label: 'memiliki' })
  }

  // Otot Spesifik
  for (const m of muscles) {
    nodes.push({ id: `mus_${m.id}`, label: m.name, group: 'specificMuscle', value: 15 })
    edges.push({ from: `grp_${m.groupId}`, to: `mus_${m.id}`, label: 'terangkai' })
  }

  // Alat
  for (const eq of equipment) {
    nodes.push({ id: `eq_${eq.id}`, label: eq.name, group: 'equipment', value: 25 })
  }

  // Latihan (Hubungan Utama)
  for (const ex of exercises) {
    nodes.push({ id: `ex_${ex.id}`, label: ex.name, group: 'exercise', value: 10 })
    edges.push({ from: `ex_${ex.id}`, to: `mus_${ex.specificMuscleId}`, label: 'mentargetkan' })
    edges.push({ from: `ex_${ex.id}`, to: `eq_${ex.equipmentId}`, label: 'membutuhkan' })
  }

  return { nodes, edges }
})
