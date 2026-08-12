import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcrypt'
const prisma = new PrismaClient()
async function main() { await prisma.user.upsert({ where: { username: 'admin' }, update: {}, create: { username: 'admin', nickname: '管理�?, passwordHash: await bcrypt.hash('admin123', 12) } }) }
main().finally(() => prisma.$disconnect())

