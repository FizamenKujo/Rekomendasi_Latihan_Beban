import prisma from '../utils/prisma'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  
  const where: any = {}
  
  if (body.equipmentId) where.equipmentId = body.equipmentId
  if (body.workoutDayId) where.workoutDayId = body.workoutDayId
  
  if (body.specificMuscleId) {
    where.specificMuscleId = body.specificMuscleId
  } else if (body.groupId) {
    where.specificMuscle = { groupId: body.groupId }
  } else if (body.categoryId) {
    where.specificMuscle = { group: { categoryId: body.categoryId } }
  }

  const recommendations = await prisma.exercise.findMany({
    where,
    include: {
      equipment: true,
      workoutDay: true,
      specificMuscle: {
        include: {
          group: {
            include: { category: true }
          }
        }
      }
    }
  })

  return recommendations
})
