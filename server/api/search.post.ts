import prisma from '../utils/prisma'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const q: string = (body.q || '').toLowerCase()

  const [equipmentList, categories, groups, muscles, workoutDays] = await Promise.all([
    prisma.equipment.findMany(),
    prisma.bodyCategory.findMany(),
    prisma.muscleGroup.findMany(),
    prisma.specificMuscle.findMany(),
    prisma.workoutDay.findMany()
  ])

  let equipmentId, categoryId, groupId, specificMuscleId, workoutDayId

  // Ekstraksi Equipment
  for (const eq of equipmentList) {
     if (q.includes(eq.name.toLowerCase()) || 
        (eq.name.toLowerCase().includes('mesin') && q.includes('mesin')) ||
        (eq.name.toLowerCase().includes('berat badan') && (q.includes('tanpa beban') || q.includes('kalistenik') || q.includes('tanpa alat')))) {
       equipmentId = eq.id
       break
     }
  }

  // Ekstraksi Specific Muscle & Group
  for (const m of muscles) {
    if (q.includes(m.name.toLowerCase()) ||
       (m.name.toLowerCase().includes('lats') && q.includes('sayap')) ||
       (m.name.toLowerCase().includes('quads') && q.includes('paha depan')) ||
       (m.name.toLowerCase().includes('hamstring') && q.includes('paha belakang'))) {
      specificMuscleId = m.id
      groupId = m.groupId
      break
    }
  }

  if (!specificMuscleId) {
    for (const g of groups) {
      if (q.includes(g.name.toLowerCase())) {
        groupId = g.id
        categoryId = g.categoryId
        break
      }
    }
  }

  if (!groupId) {
    for (const c of categories) {
      if (q.includes(c.name.toLowerCase()) ||
          (c.name.includes('atas') && q.includes('upper')) ||
          (c.name.includes('bawah') && q.includes('lower'))) {
        categoryId = c.id
        break
      }
    }
  }

  // Ekstraksi Workout Day
  for (const day of workoutDays) {
    if (q.includes(day.name.toLowerCase()) ||
       (day.name.toLowerCase().includes('push') && q.includes('dorong')) ||
       (day.name.toLowerCase().includes('pull') && q.includes('tarik')) ||
       (day.name.toLowerCase().includes('leg') && q.includes('kaki'))) {
       workoutDayId = day.id
       break
    }
  }

  const where: any = {}
  if (equipmentId) where.equipmentId = equipmentId
  if (workoutDayId) where.workoutDayId = workoutDayId
  if (specificMuscleId) {
    where.specificMuscleId = specificMuscleId
  } else if (groupId) {
    where.specificMuscle = { groupId }
  } else if (categoryId) {
    where.specificMuscle = { group: { categoryId } }
  }

  let recommendations = []
  
  if (Object.keys(where).length > 0) {
    recommendations = await prisma.exercise.findMany({
      where,
      include: {
        equipment: true,
        workoutDay: true,
        specificMuscle: { include: { group: { include: { category: true } } } }
      }
    })
  } else if (q.length > 2) {
    recommendations = await prisma.exercise.findMany({
      where: { name: { contains: q } },
      include: {
        equipment: true,
        workoutDay: true,
        specificMuscle: { include: { group: { include: { category: true } } } }
      }
    })
  } else if (q.length === 0) {
     recommendations = await prisma.exercise.findMany({
      include: {
        equipment: true,
        workoutDay: true,
        specificMuscle: { include: { group: { include: { category: true } } } }
      }
    })
  }

  return {
    detected: {
      equipmentId,
      categoryId,
      groupId,
      specificMuscleId,
      workoutDayId
    },
    exercises: recommendations
  }
})
