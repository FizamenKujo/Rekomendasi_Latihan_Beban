import prisma from '../utils/prisma'

export default defineEventHandler(async () => {
  const [equipment, categories, workoutDays] = await Promise.all([
    prisma.equipment.findMany(),
    prisma.bodyCategory.findMany({
      include: {
        groups: {
          include: {
            muscles: true
          }
        }
      }
    }),
    prisma.workoutDay.findMany()
  ])

  return {
    equipment,
    categories,
    workoutDays
  }
})
