import { ConflictException } from '@nestjs/common'
import { AuthService } from './auth.service'
describe('AuthService', () => { it('rejects duplicate usernames before creating an account', async () => { const prisma = { user: { findUnique: jest.fn().mockResolvedValue({ id: 1n }) } }; const jwt = { sign: jest.fn() }; const service = new AuthService(prisma as any, jwt as any); await expect(service.register({ username: 'admin', password: 'secret1', nickname: '管理员' })).rejects.toBeInstanceOf(ConflictException); expect(prisma.user.findUnique).toHaveBeenCalled() }) })
