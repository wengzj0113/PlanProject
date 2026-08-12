import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'
const prisma = new PrismaClient()
async function main() { await prisma.user.upsert({ where: { username: 'admin' }, update: {}, create: { username: 'admin', nickname: '管理员', passwordHash: await bcrypt.hash('admin123', 12) } }) }
main().finally(() => prisma.$disconnect())
