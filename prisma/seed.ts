import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.exercise.deleteMany()
  await prisma.workoutDay.deleteMany()
  await prisma.specificMuscle.deleteMany()
  await prisma.muscleGroup.deleteMany()
  await prisma.bodyCategory.deleteMany()
  await prisma.equipment.deleteMany()

  // 1. Peralatan
  const eqDumbel = await prisma.equipment.create({ data: { name: 'Dumbel' } })
  const eqBarbel = await prisma.equipment.create({ data: { name: 'Barbel' } })
  const eqMesin = await prisma.equipment.create({ data: { name: 'Mesin Kabel/Alat' } })
  const eqBB = await prisma.equipment.create({ data: { name: 'Berat Badan' } })

  // 2. Kategori Tubuh
  const catUpper = await prisma.bodyCategory.create({ data: { name: 'Tubuh Atas' } })
  const catLower = await prisma.bodyCategory.create({ data: { name: 'Tubuh Bawah' } })
  const catCore = await prisma.bodyCategory.create({ data: { name: 'Inti (Core)' } })

  // 3. Grup Otot
  const grpDada = await prisma.muscleGroup.create({ data: { name: 'Dada', categoryId: catUpper.id } })
  const grpPunggung = await prisma.muscleGroup.create({ data: { name: 'Punggung', categoryId: catUpper.id } })
  const grpBahu = await prisma.muscleGroup.create({ data: { name: 'Bahu', categoryId: catUpper.id } })
  const grpLengan = await prisma.muscleGroup.create({ data: { name: 'Lengan', categoryId: catUpper.id } })

  const grpPaha = await prisma.muscleGroup.create({ data: { name: 'Paha', categoryId: catLower.id } })
  const grpBokong = await prisma.muscleGroup.create({ data: { name: 'Bokong', categoryId: catLower.id } })
  const grpBetis = await prisma.muscleGroup.create({ data: { name: 'Betis', categoryId: catLower.id } })

  const grpPerut = await prisma.muscleGroup.create({ data: { name: 'Perut', categoryId: catCore.id } })

  // 4. Sub Otot Spesifik
  // Dada
  const musDadaAtas = await prisma.specificMuscle.create({ data: { name: 'Dada Atas (Incline)', groupId: grpDada.id } })
  const musDadaTengah = await prisma.specificMuscle.create({ data: { name: 'Dada Tengah/Bawah (Flat/Decline)', groupId: grpDada.id } })

  // Punggung
  const musLats = await prisma.specificMuscle.create({ data: { name: 'Lats (Vertical Pull)', groupId: grpPunggung.id } })
  const musRhomboids = await prisma.specificMuscle.create({ data: { name: 'Punggung Tengah (Rhomboids)', groupId: grpPunggung.id } })
  const musTrapezius = await prisma.specificMuscle.create({ data: { name: 'Trapezius (Atas/Tengah)', groupId: grpPunggung.id } })
  const musErector = await prisma.specificMuscle.create({ data: { name: 'Punggung Bawah (Erector Spinae)', groupId: grpPunggung.id } })

  // Bahu
  const musBahuDepan = await prisma.specificMuscle.create({ data: { name: 'Bahu Depan (Anterior)', groupId: grpBahu.id } })
  const musBahuSamping = await prisma.specificMuscle.create({ data: { name: 'Bahu Samping (Lateral)', groupId: grpBahu.id } })
  const musBahuBelakang = await prisma.specificMuscle.create({ data: { name: 'Bahu Belakang (Posterior)', groupId: grpBahu.id } })

  // Lengan
  const musBiceps = await prisma.specificMuscle.create({ data: { name: 'Biceps', groupId: grpLengan.id } })
  const musTriLong = await prisma.specificMuscle.create({ data: { name: 'Triceps (Long Head)', groupId: grpLengan.id } })
  const musTriLatMed = await prisma.specificMuscle.create({ data: { name: 'Triceps (Lateral/Medial Head)', groupId: grpLengan.id } })
  const musForearms = await prisma.specificMuscle.create({ data: { name: 'Lengan Bawah (Forearms)', groupId: grpLengan.id } })

  // Tubuh Bawah
  const musQuads = await prisma.specificMuscle.create({ data: { name: 'Paha Depan (Quads)', groupId: grpPaha.id } })
  const musHamstrings = await prisma.specificMuscle.create({ data: { name: 'Paha Belakang (Hamstrings)', groupId: grpPaha.id } })
  const musGlutes = await prisma.specificMuscle.create({ data: { name: 'Bokong (Glutes)', groupId: grpBokong.id } })
  const musCalves = await prisma.specificMuscle.create({ data: { name: 'Betis (Calves)', groupId: grpBetis.id } })

  // Perut (Core)
  const musAbsAtas = await prisma.specificMuscle.create({ data: { name: 'Abs Atas', groupId: grpPerut.id } })
  const musAbsBawah = await prisma.specificMuscle.create({ data: { name: 'Abs Bawah', groupId: grpPerut.id } })
  const musObliques = await prisma.specificMuscle.create({ data: { name: 'Obliques (Samping)', groupId: grpPerut.id } })

  // 5. Workout Day (Logika Kategori Hari Latihan)
  const dayPush = await prisma.workoutDay.create({ data: { name: 'Push Day' } })
  const dayPull = await prisma.workoutDay.create({ data: { name: 'Pull Day' } })
  const dayLegCore = await prisma.workoutDay.create({ data: { name: 'Leg & Core Day' } })

  // 6. Masukkan 50 Data Latihan
  const exercises = [
    // --- PUSH DAY (Dada, Bahu Depan/Samping, Triceps) ---
    { name: 'Incline Dumbbell Press', equipmentId: eqDumbel.id, specificMuscleId: musDadaAtas.id, workoutDayId: dayPush.id },
    { name: 'Incline Barbell Bench Press', equipmentId: eqBarbel.id, specificMuscleId: musDadaAtas.id, workoutDayId: dayPush.id },
    { name: 'Low to High Cable Crossover', equipmentId: eqMesin.id, specificMuscleId: musDadaAtas.id, workoutDayId: dayPush.id },
    { name: 'Push-up Kaki Di Atas Papan (Decline Push-up)', equipmentId: eqBB.id, specificMuscleId: musDadaAtas.id, workoutDayId: dayPush.id },
    
    { name: 'Flat Barbell Bench Press', equipmentId: eqBarbel.id, specificMuscleId: musDadaTengah.id, workoutDayId: dayPush.id },
    { name: 'Flat Dumbbell Bench Press', equipmentId: eqDumbel.id, specificMuscleId: musDadaTengah.id, workoutDayId: dayPush.id },
    { name: 'Pec Deck Fly Machine', equipmentId: eqMesin.id, specificMuscleId: musDadaTengah.id, workoutDayId: dayPush.id },
    { name: 'Push-up Standar', equipmentId: eqBB.id, specificMuscleId: musDadaTengah.id, workoutDayId: dayPush.id },
    { name: 'Chest Dip', equipmentId: eqBB.id, specificMuscleId: musDadaTengah.id, workoutDayId: dayPush.id },

    { name: 'Overhead Press Barbel (OHP)', equipmentId: eqBarbel.id, specificMuscleId: musBahuDepan.id, workoutDayId: dayPush.id },
    { name: 'Seated Dumbbell Shoulder Press', equipmentId: eqDumbel.id, specificMuscleId: musBahuDepan.id, workoutDayId: dayPush.id },
    { name: 'Machine Shoulder Press', equipmentId: eqMesin.id, specificMuscleId: musBahuDepan.id, workoutDayId: dayPush.id },

    { name: 'Dumbbell Lateral Raise', equipmentId: eqDumbel.id, specificMuscleId: musBahuSamping.id, workoutDayId: dayPush.id },
    { name: 'Cable Lateral Raise', equipmentId: eqMesin.id, specificMuscleId: musBahuSamping.id, workoutDayId: dayPush.id },

    { name: 'Overhead Triceps Extension (Dumbel)', equipmentId: eqDumbel.id, specificMuscleId: musTriLong.id, workoutDayId: dayPush.id },
    { name: 'Overhead Cable Triceps Extension', equipmentId: eqMesin.id, specificMuscleId: musTriLong.id, workoutDayId: dayPush.id },
    { name: 'Skullcrusher Barbel (EZ-Bar)', equipmentId: eqBarbel.id, specificMuscleId: musTriLong.id, workoutDayId: dayPush.id },

    { name: 'Triceps Pushdown (Kabel)', equipmentId: eqMesin.id, specificMuscleId: musTriLatMed.id, workoutDayId: dayPush.id },
    { name: 'Close-Grip Bench Press', equipmentId: eqBarbel.id, specificMuscleId: musTriLatMed.id, workoutDayId: dayPush.id },
    { name: 'Triceps Dips di Bangku', equipmentId: eqBB.id, specificMuscleId: musTriLatMed.id, workoutDayId: dayPush.id },

    // --- PULL DAY (Punggung, Biceps, Bahu Belakang) ---
    { name: 'Pull-up', equipmentId: eqBB.id, specificMuscleId: musLats.id, workoutDayId: dayPull.id },
    { name: 'Lat Pulldown Machine', equipmentId: eqMesin.id, specificMuscleId: musLats.id, workoutDayId: dayPull.id },
    { name: 'Straight Arm Pulldown', equipmentId: eqMesin.id, specificMuscleId: musLats.id, workoutDayId: dayPull.id },

    { name: 'Barbell Row', equipmentId: eqBarbel.id, specificMuscleId: musRhomboids.id, workoutDayId: dayPull.id },
    { name: 'Dumbbell Row Satu Tangan', equipmentId: eqDumbel.id, specificMuscleId: musRhomboids.id, workoutDayId: dayPull.id },
    { name: 'Seated Cable Row', equipmentId: eqMesin.id, specificMuscleId: musRhomboids.id, workoutDayId: dayPull.id },
    { name: 'T-Bar Row Mesin', equipmentId: eqMesin.id, specificMuscleId: musRhomboids.id, workoutDayId: dayPull.id },

    { name: 'Barbell Shrugs', equipmentId: eqBarbel.id, specificMuscleId: musTrapezius.id, workoutDayId: dayPull.id },
    { name: 'Dumbbell Shrugs', equipmentId: eqDumbel.id, specificMuscleId: musTrapezius.id, workoutDayId: dayPull.id },

    { name: 'Back Extension (Hyperextension)', equipmentId: eqMesin.id, specificMuscleId: musErector.id, workoutDayId: dayPull.id },
    { name: 'Superman Pose', equipmentId: eqBB.id, specificMuscleId: musErector.id, workoutDayId: dayPull.id },

    { name: 'Face Pulls Kabel', equipmentId: eqMesin.id, specificMuscleId: musBahuBelakang.id, workoutDayId: dayPull.id },
    { name: 'Reverse Pec Deck / Machine Fly', equipmentId: eqMesin.id, specificMuscleId: musBahuBelakang.id, workoutDayId: dayPull.id },
    { name: 'Bent-Over Dumbbell Reverse Fly', equipmentId: eqDumbel.id, specificMuscleId: musBahuBelakang.id, workoutDayId: dayPull.id },

    { name: 'Barbell Bicep Curl', equipmentId: eqBarbel.id, specificMuscleId: musBiceps.id, workoutDayId: dayPull.id },
    { name: 'Alternating Dumbbell Curl', equipmentId: eqDumbel.id, specificMuscleId: musBiceps.id, workoutDayId: dayPull.id },
    { name: 'Preacher Curl Mesin', equipmentId: eqMesin.id, specificMuscleId: musBiceps.id, workoutDayId: dayPull.id },

    { name: 'Hammer Curl Dumbel', equipmentId: eqDumbel.id, specificMuscleId: musForearms.id, workoutDayId: dayPull.id },
    { name: 'Wrist Curl Barbel', equipmentId: eqBarbel.id, specificMuscleId: musForearms.id, workoutDayId: dayPull.id },

    // --- LEG & CORE DAY (Paha, Bokong, Betis, Perut) ---
    { name: 'Barbell Squat (High Bar / Low Bar)', equipmentId: eqBarbel.id, specificMuscleId: musQuads.id, workoutDayId: dayLegCore.id },
    { name: 'Leg Press Mesin', equipmentId: eqMesin.id, specificMuscleId: musQuads.id, workoutDayId: dayLegCore.id },
    { name: 'Leg Extension Mesin', equipmentId: eqMesin.id, specificMuscleId: musQuads.id, workoutDayId: dayLegCore.id },
    { name: 'Bulgarian Split Squat Dumbel', equipmentId: eqDumbel.id, specificMuscleId: musQuads.id, workoutDayId: dayLegCore.id },
    { name: 'Squat Beban Badan (Bodyweight)', equipmentId: eqBB.id, specificMuscleId: musQuads.id, workoutDayId: dayLegCore.id },

    { name: 'Romanian Deadlift (RDL) Barbel', equipmentId: eqBarbel.id, specificMuscleId: musHamstrings.id, workoutDayId: dayLegCore.id },
    { name: 'Seated Leg Curl Mesin', equipmentId: eqMesin.id, specificMuscleId: musHamstrings.id, workoutDayId: dayLegCore.id },
    { name: 'Stiff-Leg Deadlift Dumbel', equipmentId: eqDumbel.id, specificMuscleId: musHamstrings.id, workoutDayId: dayLegCore.id },

    { name: 'Barbell Hip Thrust', equipmentId: eqBarbel.id, specificMuscleId: musGlutes.id, workoutDayId: dayLegCore.id },
    { name: 'Cable Glute Kickback', equipmentId: eqMesin.id, specificMuscleId: musGlutes.id, workoutDayId: dayLegCore.id },

    { name: 'Standing Calf Raise Mesin / Barbel', equipmentId: eqBarbel.id, specificMuscleId: musCalves.id, workoutDayId: dayLegCore.id },
    { name: 'Seated Calf Raise Mesin', equipmentId: eqMesin.id, specificMuscleId: musCalves.id, workoutDayId: dayLegCore.id },

    { name: 'Crunch', equipmentId: eqBB.id, specificMuscleId: musAbsAtas.id, workoutDayId: dayLegCore.id },
    { name: 'Cable Crunch', equipmentId: eqMesin.id, specificMuscleId: musAbsAtas.id, workoutDayId: dayLegCore.id },

    { name: 'Hanging Leg Raise', equipmentId: eqBB.id, specificMuscleId: musAbsBawah.id, workoutDayId: dayLegCore.id },
    { name: 'Lying Leg Raise', equipmentId: eqBB.id, specificMuscleId: musAbsBawah.id, workoutDayId: dayLegCore.id },

    { name: 'Russian Twist Dumbel', equipmentId: eqDumbel.id, specificMuscleId: musObliques.id, workoutDayId: dayLegCore.id },
    { name: 'Bicycle Crunch', equipmentId: eqBB.id, specificMuscleId: musObliques.id, workoutDayId: dayLegCore.id }
  ]

  for (const ex of exercises) {
    await prisma.exercise.create({ data: ex })
  }

  console.log('Database telah di-seed dengan ontologi data latihan beban lanjutan secara menyeluruh!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
