import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { createHash } from 'node:crypto';
import { AuthService } from './auth.service.js';
import { MailService } from '../mail/mail.service.js';
import { User } from '../users/entities/user.entity.js';

describe('AuthService', () => {
  let service: AuthService;
  const repo = {
    findOneBy: vi.fn(),
    update: vi.fn(),
    save: vi.fn(),
    create: vi.fn((x) => x),
  };
  const mail = { welcome: vi.fn(), reset: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();
    const mod = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: repo },
        { provide: JwtService, useValue: { signAsync: vi.fn() } },
        { provide: MailService, useValue: mail },
      ],
    }).compile();
    service = mod.get(AuthService);
  });

  it('sends a welcome mail after registration', async () => {
    repo.findOneBy.mockResolvedValue(null);
    repo.save.mockResolvedValue({
      id: 'u1',
      email: 'a@b.test',
      role: 'STUDENT',
    });
    await service.register({ email: 'a@b.test', password: 'Student123!' });
    expect(mail.welcome).toHaveBeenCalledWith('a@b.test');
  });

  it('does not reveal unknown emails on forgot', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.forgot('x@y.test')).resolves.toHaveProperty('message');
    expect(mail.reset).not.toHaveBeenCalled();
  });

  it('stores only the token hash and mails the raw token', async () => {
    repo.findOneBy.mockResolvedValue({ id: 'u1' });
    await service.forgot('a@b.test');
    const token = mail.reset.mock.calls[0][1] as string;
    const stored = repo.update.mock.calls[0][1] as { resetTokenHash: string };
    expect(stored.resetTokenHash).toBe(
      createHash('sha256').update(token).digest('hex'),
    );
    expect(stored.resetTokenHash).not.toBe(token);
  });

  it('rejects an invalid or used token', async () => {
    repo.update.mockResolvedValue({ affected: 0 });
    await expect(service.reset('bad', 'NewPass123!')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('resets the password with a valid token', async () => {
    repo.update.mockResolvedValue({ affected: 1 });
    await expect(service.reset('good', 'NewPass123!')).resolves.toEqual({
      message: 'Mot de passe modifie',
    });
  });
});
