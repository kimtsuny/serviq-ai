import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { SqlQueryError } from '@prisma/orm-family-sql/errors';
import argon2 from 'argon2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../prisma/prisma.service.js';
import type { CreateEmployeeDto } from './dto/create-employee.dto.js';
import {
  EmployeesService,
  type EmployeeSummary,
} from './employees.service.js';

interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role: 'ADMIN' | 'AGENT';
  organizationId: string;
}

function createPrismaMock() {
  const all = vi.fn<() => Promise<EmployeeSummary[]>>();
  const asc = vi.fn(() => 'createdAt_asc');
  const orderBy = vi.fn(
    (selector: (u: { createdAt: { asc: typeof asc } }) => unknown) => {
      selector({ createdAt: { asc } });
      return { all };
    },
  );
  const first = vi.fn<() => Promise<{ id: string } | null>>();
  const where = vi.fn(() => ({ orderBy, first }));
  const create = vi.fn<(data: CreateUserInput) => Promise<EmployeeSummary>>();
  const select = vi.fn(() => ({ where, create }));

  const prisma = {
    orm: {
      public: {
        User: { select },
      },
    },
  };

  return {
    prisma: prisma as unknown as PrismaService,
    mocks: { select, where, orderBy, asc, all, first, create },
  };
}

describe('EmployeesService', () => {
  let service: EmployeesService;
  let mocks: ReturnType<typeof createPrismaMock>['mocks'];

  beforeEach(() => {
    const created = createPrismaMock();
    service = new EmployeesService(created.prisma);
    mocks = created.mocks;
    mocks.first.mockResolvedValue(null);
  });

  describe('listByOrganization', () => {
    it('selects only safe employee fields scoped to the given organizationId', async () => {
      const now = new Date('2027-01-02T08:00:00.000Z');
      const records: EmployeeSummary[] = [
        {
          id: 'user-1',
          email: 'owner@org-a.example.com',
          name: 'Org A Owner',
          role: 'OWNER',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'user-2',
          email: 'agent@org-a.example.com',
          name: null,
          role: 'AGENT',
          createdAt: now,
          updatedAt: now,
        },
      ];
      mocks.all.mockResolvedValue(records);

      const result = await service.listByOrganization('org-a');

      expect(mocks.select).toHaveBeenCalledWith(
        'id',
        'email',
        'name',
        'role',
        'createdAt',
        'updatedAt',
      );
      expect(mocks.select).not.toHaveBeenCalledWith(
        expect.stringContaining('passwordHash'),
      );
      expect(mocks.where).toHaveBeenCalledWith({ organizationId: 'org-a' });
      expect(mocks.orderBy).toHaveBeenCalledTimes(1);
      expect(mocks.asc).toHaveBeenCalledTimes(1);
      expect(mocks.all).toHaveBeenCalledTimes(1);
      expect(result).toEqual(records);
    });

    it('returns an empty array when the organization has no employees', async () => {
      mocks.all.mockResolvedValue([]);

      await expect(service.listByOrganization('empty-org')).resolves.toEqual(
        [],
      );
      expect(mocks.where).toHaveBeenCalledWith({ organizationId: 'empty-org' });
    });
  });

  describe('createEmployee', () => {
    const baseDto = {
      name: 'Sara Ahmed',
      email: '  Sara.Ahmed@Example.COM  ',
      password: '  StrongPassword123!  ',
      role: 'AGENT' as const,
    };

    const now = new Date('2027-01-02T09:00:00.000Z');

    beforeEach(() => {
      mocks.create.mockResolvedValue({
        id: 'emp-1',
        email: 'sara.ahmed@example.com',
        name: 'Sara Ahmed',
        role: 'AGENT',
        createdAt: now,
        updatedAt: now,
      });
    });

    it('creates an employee with Argon2id hash, normalized email, actor organizationId, and safe projection', async () => {
      const dto: CreateEmployeeDto = { ...baseDto, role: 'ADMIN' };
      const result = await service.createEmployee(
        { organizationId: 'org-a', role: 'OWNER' },
        dto,
      );

      expect(mocks.where).toHaveBeenCalledWith({
        email: 'sara.ahmed@example.com',
      });

      const createPayload = mocks.create.mock.calls[0]?.[0];
      expect(createPayload).toBeDefined();
      expect(createPayload!.email).toBe('sara.ahmed@example.com');
      expect(createPayload!.name).toBe('Sara Ahmed');
      expect(createPayload!.role).toBe('ADMIN');
      expect(createPayload!.organizationId).toBe('org-a');
      expect(createPayload!.passwordHash.startsWith('$argon2id$')).toBe(true);
      await expect(
        argon2.verify(createPayload!.passwordHash, dto.password),
      ).resolves.toBe(true);

      expect(mocks.select).toHaveBeenLastCalledWith(
        'id',
        'email',
        'name',
        'role',
        'createdAt',
        'updatedAt',
      );
      expect(result).not.toHaveProperty('passwordHash');
      expect(result).not.toHaveProperty('password');
      expect(result).not.toHaveProperty('organizationId');
    });

    it('allows ADMIN to create an AGENT account', async () => {
      await service.createEmployee(
        { organizationId: 'org-a', role: 'ADMIN' },
        { ...baseDto, role: 'AGENT' },
      );

      expect(mocks.create).toHaveBeenCalledTimes(1);
      expect(mocks.create.mock.calls[0]?.[0]?.organizationId).toBe('org-a');
      expect(mocks.create.mock.calls[0]?.[0]?.role).toBe('AGENT');
    });

    it('forbids ADMIN from creating an ADMIN account', async () => {
      await expect(
        service.createEmployee(
          { organizationId: 'org-a', role: 'ADMIN' },
          { ...baseDto, role: 'ADMIN' },
        ),
      ).rejects.toThrow(
        new ForbiddenException('ADMIN users can only create AGENT accounts'),
      );
      expect(mocks.first).not.toHaveBeenCalled();
      expect(mocks.create).not.toHaveBeenCalled();
    });

    it('forbids AGENT from creating employees', async () => {
      await expect(
        service.createEmployee(
          { organizationId: 'org-a', role: 'AGENT' },
          baseDto,
        ),
      ).rejects.toThrow(ForbiddenException);
      expect(mocks.create).not.toHaveBeenCalled();
    });

    it('rejects attempts to create an OWNER account directly', async () => {
      await expect(
        service.createEmployee(
          { organizationId: 'org-a', role: 'OWNER' },
          { ...baseDto, role: 'OWNER' } as unknown as CreateEmployeeDto,
        ),
      ).rejects.toThrow(BadRequestException);
      expect(mocks.create).not.toHaveBeenCalled();
    });

    it('throws ConflictException when email already exists', async () => {
      mocks.first.mockResolvedValue({ id: 'existing-user' });

      await expect(
        service.createEmployee(
          { organizationId: 'org-a', role: 'OWNER' },
          baseDto,
        ),
      ).rejects.toThrow(
        new ConflictException('Email address is already registered'),
      );
      expect(mocks.create).not.toHaveBeenCalled();
    });

    it('maps concurrent email unique constraint violations (23505) to ConflictException', async () => {
      mocks.create.mockRejectedValue(
        new SqlQueryError('duplicate key value', {
          sqlState: '23505',
          constraint: 'User_email_key',
        }),
      );

      await expect(
        service.createEmployee(
          { organizationId: 'org-a', role: 'OWNER' },
          baseDto,
        ),
      ).rejects.toThrow(
        new ConflictException('Email address is already registered'),
      );
    });

    it('throws InternalServerErrorException without leaking details on unexpected failure', async () => {
      mocks.create.mockRejectedValue(new Error('sensitive db connection info'));

      await expect(
        service.createEmployee(
          { organizationId: 'org-a', role: 'OWNER' },
          baseDto,
        ),
      ).rejects.toThrow(
        new InternalServerErrorException('Unable to create employee'),
      );
    });
  });
});
