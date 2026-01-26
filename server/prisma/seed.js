// prisma/seed.js
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // 1. Create Hobbies
  const tech = await prisma.hobby.upsert({
    where: { name: 'Technology' },
    update: {},
    create: { name: 'Technology' },
  })

  const art = await prisma.hobby.upsert({
    where: { name: 'Art & Design' },
    update: {},
    create: { name: 'Art & Design' },
  })

  const gaming = await prisma.hobby.upsert({
    where: { name: 'Gaming' },
    update: {},
    create: { name: 'Gaming' },
  })

  // 2. Create Communities (Clubs)
  const communities = [
    {
      name: 'Web Dev Wizards',
      description: 'Discuss React, Node.js and modern web stacks.',
      iconName: 'Code',
      colorHex: '#3b82f6', // Blue
      hobbyId: tech.id
    },
    {
      name: 'Pythonistas',
      description: 'Data science, AI, and scripting with Python.',
      iconName: 'Laptop',
      colorHex: '#eab308', // Yellow
      hobbyId: tech.id
    },
    {
      name: 'Digital Artists',
      description: 'Showcase your work and get feedback.',
      iconName: 'Palette',
      colorHex: '#a855f7', // Purple
      hobbyId: art.id
    },
    {
      name: 'Photography Club',
      description: 'Shutter speed, aperture, and composition.',
      iconName: 'Camera',
      colorHex: '#ec4899', // Pink
      hobbyId: art.id
    },
    {
      name: 'Minecraft Server',
      description: 'Official server discussion and builds.',
      iconName: 'Gamepad2',
      colorHex: '#22c55e', // Green
      hobbyId: gaming.id
    }
  ]

  for (const community of communities) {
    await prisma.community.upsert({
      where: { name: community.name },
      update: {},
      create: community,
    })
  }

  console.log('✅ Database seeded successfully!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })