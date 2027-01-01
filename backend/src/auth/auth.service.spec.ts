import {
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { SqlQueryError } from '@prisma/orm-family-sql/errors';
import argon2 from 'argon2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import type { RegisterDto } from './dto/register.dto.js';

const validDto: RegisterDto = {
  organizationName: 'Al Amal Store',
  slug: 'al-amal',
  ownerName: 'Ahmed Ali',
  ownerEmail: 'ahmed@example.com',
  password: 'StrongPassword123!',
};

function createPrismaMock() {
  const orgFirst = vi.fn<() => Promise<{ id: string } | null>>();
  const orgSelect = vi.fn(() => ({
    where: vi.fn(() => ({ first: orgFirst })),
  }));

  const userFirst = vi.fn<() => Promise<{ id: string } | null>>();
  const userSelect = vi.fn(() => ({
    where: vi.fn(() => ({ first: userFirst })),
  }));

  const txOrgCreate = vi.fn<
    (data: { name: string; slug: string }) => Promise<{
      id: string;
      name: string;
      slug: string;
    }>
  >();
  const txOrgSelect = vi.fn(() => ({ create: txOrgCreate }));

  const txUserCreate = vi.fn<
    (data: {
      name: string;
      email: string;
      passwordHash: string;
      role: 'OWNER' | 'ADMIN' | 'AGENT';
      organizationId: string;
    }) => Promise<{
      id: string;
      name: string | null;
      email: string;
      role: 'OWNER' | 'ADMIN' | 'AGENT';
    }>
  >();
  const txUserSelect = vi.fn(() => ({ create: txUserCreate }));

  const tx = {
    orm: {
      public: {
        Organization: { select: txOrgSelect },
        User: { select: txUserSelect },
      },
    },
  };

  const transaction = vi.fn((fn: (t: typeof tx) => Promise<unknown>) => fn(tx));

  const prisma = {
    orm: {
      public: {
        Organization: { select: orgSelect },
        User: { select: userSelect },
      },
    },
    client: {
      transaction,
    },
  };

  return {
    prisma: prisma as unknown as PrismaService,
    mocks: {
      orgFirst,
      userFirst,
      txOrgSelect,
      txOrgCreate,
      txUserSelect,
      txUserCreate,
      transaction,
    },
  };
}

describe('AuthService', () => {
  let service: AuthService;
  let mocks: ReturnType<typeof createPrismaMock>['mocks'];

  beforeEach(() => {
    const created = createPrismaMock();
    service = new AuthService(created.prisma);
    mocks = created.mocks;

    mocks.orgFirst.mockResolvedValue(null);
    mocks.userFirst.mockResolvedValue(null);
    mocks.txOrgCreate.mockResolvedValue({
      id: 'org-uuid-1',
      name: validDto.organizationName,
      slug: validDto.slug,
    });
    mocks.txUserCreate.mockResolvedValue({
      id: 'user-uuid-1',
      name: validDto.ownerName,
      email: validDto.ownerEmail,
      role: 'OWNER',
    });
  });

  it('registers an organization and owner user atomically inside a transaction', async () => {
    const result = await service.register(validDto);

    expect(mocks.transaction).toHaveBeenCalledTimes(1);
    expect(mocks.txOrgSelect).toHaveBeenCalledWith('id', 'name', 'slug');
    expect(mocks.txOrgCreate).toHaveBeenCalledWith({
      name: 'Al Amal Store',
      slug: 'al-amal',
    });
    expect(mocks.txUserSelect).toHaveBeenCalledWith(
      'id',
      'name',
      'email',
      'role',
    );
    expect(mocks.txUserCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Ahmed Ali',
        email: 'ahmed@example.com',
        role: 'OWNER',
        organizationId: 'org-uuid-1',
      }),
    );

    expect(result).toEqual({
      message: 'Organization registered successfully',
      data: {
        organization: {
          id: 'org-uuid-1',
          name: 'Al Amal Store',
          slug: 'al-amal',
        },
        user: {
          id: 'user-uuid-1',
          name: 'Ahmed Ali',
          email: 'ahmed@example.com',
          role: 'OWNER',
        },
      },
    });
  });

  it('throws ConflictException when organization slug already exists', async () => {
    mocks.orgFirst.mockResolvedValue({ id: 'existing-org' });

    await expect(service.register(validDto)).rejects.toThrow(
      new ConflictException('Organization slug is already taken'),
    );
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it('throws ConflictException when owner email already exists', async () => {
    mocks.userFirst.mockResolvedValue({ id: 'existing-user' });

    await expect(service.register(validDto)).rejects.toThrow(
      new ConflictException('Email address is already registered'),
    );
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it('hashes the password with Argon2id before persisting', async () => {
    await service.register(validDto);

    const createPayload = mocks.txUserCreate.mock.calls[0]?.[0];
    expect(createPayload).toBeDefined();
    expect(createPayload!.passwordHash).not.toBe(validDto.password);
    expect(createPayload!.passwordHash.startsWith('$argon2id$')).toBe(true);
    await expect(
      argon2.verify(createPayload!.passwordHash, validDto.password),
    ).resolves.toBe(true);
  });

  it('never returns passwordHash or plaintext password in the response', async () => {
    const result = await service.register(validDto);
    const serialized = JSON.stringify(result);

    expect(result.data.user).not.toHaveProperty('passwordHash');
    expect(result.data.user).not.toHaveProperty('password');
    expect(serialized).not.toContain('passwordHash');
    expect(serialized).not.toContain(validDto.password);
    expect(serialized).not.toContain('$argon2id$');
  });

  it('throws InternalServerErrorException without leaking details when transaction fails', async () => {
    mocks.txUserCreate.mockRejectedValue(
      new Error('sensitive database failure details'),
    );

    await expect(service.register(validDto)).rejects.toThrow(
      new InternalServerErrorException('Unable to complete registration'),
    );
  });

  it('maps concurrent slug unique constraint violations to ConflictException', async () => {
    mocks.txOrgCreate.mockRejectedValue(
      new SqlQueryError('duplicate key value', {
        sqlState: '23505',
        constraint: 'Organization_slug_key',
      }),
    );

    await expect(service.register(validDto)).rejects.toThrow(
      new ConflictException('Organization slug is already taken'),
    );
  });

  it('maps concurrent email unique constraint violations to ConflictException', async () => {
    mocks.txUserCreate.mockRejectedValue(
      new SqlQueryError('duplicate key value', {
        sqlState: '23505',
        constraint: 'User_email_key',
      }),
    );

    await expect(service.register(validDto)).rejects.toThrow(
      new ConflictException('Email address is already registered'),
    );
  });
});
