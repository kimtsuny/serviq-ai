import {
  ConflictException,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import { SqlQueryError } from '@prisma/orm-family-sql/errors';
import argon2 from 'argon2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../prisma/prisma.service.js';
import { AuthService, type JwtPayload } from './auth.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

const validDto: RegisterDto = {
  organizationName: 'Al Amal Store',
  slug: 'al-amal',
  ownerName: 'Ahmed Ali',
  ownerEmail: 'ahmed@example.com',
  password: 'StrongPassword123!',
};

const validLoginDto: LoginDto = {
  email: 'ahmed@example.com',
  password: 'StrongPassword123!',
};

interface MockUserRecord {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string;
  role: 'OWNER' | 'ADMIN' | 'AGENT';
  organizationId: string;
}

function createPrismaMock() {
  const orgFirst = vi.fn<() => Promise<{ id: string } | null>>();
  const orgSelect = vi.fn(() => ({
    where: vi.fn(() => ({ first: orgFirst })),
  }));

  const userFirst = vi.fn<() => Promise<MockUserRecord | { id: string } | null>>();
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

  const signAsync = vi.fn<(payload: JwtPayload) => Promise<string>>();
  const jwtService = {
    signAsync,
  };

  return {
    prisma: prisma as unknown as PrismaService,
    jwtService: jwtService as unknown as JwtService,
    mocks: {
      orgFirst,
      userSelect,
      userFirst,
      txOrgSelect,
      txOrgCreate,
      txUserSelect,
      txUserCreate,
      transaction,
      signAsync,
    },
  };
}

describe('AuthService', () => {
  let service: AuthService;
  let mocks: ReturnType<typeof createPrismaMock>['mocks'];

  beforeEach(() => {
    const created = createPrismaMock();
    service = new AuthService(created.prisma, created.jwtService);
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
    mocks.signAsync.mockResolvedValue('signed.jwt.token');
  });

  describe('register', () => {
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

  describe('login', () => {
    let passwordHash: string;

    beforeEach(async () => {
      passwordHash = await argon2.hash(validLoginDto.password, {
        type: argon2.argon2id,
      });
    });

    it('authenticates a user, verifies password with Argon2, and returns a signed JWT', async () => {
      const verifySpy = vi.spyOn(argon2, 'verify');
      mocks.userFirst.mockResolvedValue({
        id: 'user-uuid-1',
        email: validLoginDto.email,
        name: 'Ahmed Ali',
        passwordHash,
        role: 'OWNER',
        organizationId: 'org-uuid-1',
      });

      const result = await service.login(validLoginDto);

      expect(mocks.userSelect).toHaveBeenCalledWith(
        'id',
        'email',
        'name',
        'passwordHash',
        'role',
        'organizationId',
      );
      expect(verifySpy).toHaveBeenCalledWith(
        passwordHash,
        validLoginDto.password,
      );
      expect(mocks.signAsync).toHaveBeenCalledTimes(1);
      expect(mocks.signAsync).toHaveBeenCalledWith({
        sub: 'user-uuid-1',
        organizationId: 'org-uuid-1',
        role: 'OWNER',
      });

      expect(result).toEqual({
        message: 'Login successful',
        data: {
          accessToken: 'signed.jwt.token',
          tokenType: 'Bearer',
          expiresIn: 900,
          user: {
            id: 'user-uuid-1',
            name: 'Ahmed Ali',
            email: 'ahmed@example.com',
            role: 'OWNER',
            organizationId: 'org-uuid-1',
          },
        },
      });

      verifySpy.mockRestore();
    });

    it('throws UnauthorizedException for a nonexistent email without signing a token', async () => {
      mocks.userFirst.mockResolvedValue(null);

      await expect(service.login(validLoginDto)).rejects.toThrow(
        new UnauthorizedException('Invalid email or password'),
      );
      expect(mocks.signAsync).not.toHaveBeenCalled();
    });

    it('throws UnauthorizedException for an incorrect password without signing a token', async () => {
      const verifySpy = vi.spyOn(argon2, 'verify');
      mocks.userFirst.mockResolvedValue({
        id: 'user-uuid-1',
        email: validLoginDto.email,
        name: 'Ahmed Ali',
        passwordHash,
        role: 'OWNER',
        organizationId: 'org-uuid-1',
      });

      await expect(
        service.login({
          email: validLoginDto.email,
          password: 'WrongPassword123!',
        }),
      ).rejects.toThrow(new UnauthorizedException('Invalid email or password'));

      expect(verifySpy).toHaveBeenCalledWith(passwordHash, 'WrongPassword123!');
      expect(mocks.signAsync).not.toHaveBeenCalled();
      verifySpy.mockRestore();
    });

    it('uses the same generic error message for nonexistent email and incorrect password', async () => {
      mocks.userFirst.mockResolvedValueOnce(null);
      let missingUserError: unknown;
      try {
        await service.login(validLoginDto);
      } catch (error) {
        missingUserError = error;
      }

      mocks.userFirst.mockResolvedValueOnce({
        id: 'user-uuid-1',
        email: validLoginDto.email,
        name: 'Ahmed Ali',
        passwordHash,
        role: 'OWNER',
        organizationId: 'org-uuid-1',
      });
      let wrongPasswordError: unknown;
      try {
        await service.login({
          email: validLoginDto.email,
          password: 'WrongPassword123!',
        });
      } catch (error) {
        wrongPasswordError = error;
      }

      expect(missingUserError).toBeInstanceOf(UnauthorizedException);
      expect(wrongPasswordError).toBeInstanceOf(UnauthorizedException);
      expect((missingUserError as UnauthorizedException).message).toBe(
        'Invalid email or password',
      );
      expect((wrongPasswordError as UnauthorizedException).message).toBe(
        (missingUserError as UnauthorizedException).message,
      );
    });

    it('never exposes password or passwordHash in the JWT payload or response', async () => {
      mocks.userFirst.mockResolvedValue({
        id: 'user-uuid-1',
        email: validLoginDto.email,
        name: 'Ahmed Ali',
        passwordHash,
        role: 'OWNER',
        organizationId: 'org-uuid-1',
      });

      const result = await service.login(validLoginDto);
      const signedPayload = mocks.signAsync.mock.calls[0]?.[0];
      const serializedResponse = JSON.stringify(result);

      expect(signedPayload).toEqual({
        sub: 'user-uuid-1',
        organizationId: 'org-uuid-1',
        role: 'OWNER',
      });
      expect(signedPayload).not.toHaveProperty('password');
      expect(signedPayload).not.toHaveProperty('passwordHash');

      expect(result.data.user).not.toHaveProperty('password');
      expect(result.data.user).not.toHaveProperty('passwordHash');
      expect(serializedResponse).not.toContain('passwordHash');
      expect(serializedResponse).not.toContain(validLoginDto.password);
      expect(serializedResponse).not.toContain(passwordHash);
    });
  });
});
