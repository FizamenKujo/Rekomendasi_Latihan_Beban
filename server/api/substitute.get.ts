import prisma from '../utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const currentId = parseInt(query.id as string)

  if (!currentId) return []

  const currentExercise = await prisma.exercise.findUnique({
    where: { id: currentId },
    include: { specificMuscle: true }
  })

  if (!currentExercise) return []

  // Semantic Substitution: Otot yang sama, tapi tidak butuh alat yang sama
  const substitutes = await prisma.exercise.findMany({
    where: {
      specificMuscleId: currentExercise.specificMuscleId,
      equipmentId: { not: currentExercise.equipmentId },
      id: { not: currentId }
    },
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

  return substitutes
})
