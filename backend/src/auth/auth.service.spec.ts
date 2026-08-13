import { ConflictException } from '@nestjs/common'
import { jest } from '@jest/globals'
import { AuthService } from './auth.service'

describe('AuthService', () => {
  it('rejects duplicate usernames before creating an account', async () => {
    const findUnique: any = jest.fn(); findUnique.mockResolvedValue({ id: 1n })
    const prisma = { user: { findUnique } }
    const jwt = { sign: jest.fn() }
    const service = new AuthService(prisma as any, jwt as any)
    await expect(service.register({ username: 'admin', password: 'secret1', nickname: '管理员' })).rejects.toBeInstanceOf(ConflictException)
    expect(findUnique).toHaveBeenCalled()
  })
})
