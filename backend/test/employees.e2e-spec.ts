import { randomUUID } from 'node:crypto';
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, type TestingModule } from '@nestjs/testing';
import argon2 from 'argon2';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import type { UserRole } from '../src/auth/types/jwt-payload.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

interface EmployeeApiResponse {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

describe('EmployeesController (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;
  const originalJwtSecret = process.env['JWT_SECRET'];

  const uniqueSuffix = randomUUID().slice(0, 8);
  const createdOrganizationIds: string[] = [];
  const createdUserIds: string[] = [];

  let orgAId: string;
  let orgBId: string;
  let orgAOwnerId: string;
  let orgAAdminId: string;
  let orgAAgentId: string;
  let orgBOwnerId: string;

  async function signToken(params: {
    sub: string;
    organizationId: string;
    role: UserRole;
    expiresIn?: number;
  }): Promise<string> {
    return jwtService.signAsync(
      {
        sub: params.sub,
        organizationId: params.organizationId,
        role: params.role,
      },
      params.expiresIn === undefined ? undefined : { expiresIn: params.expiresIn },
    );
  }

  beforeAll(async () => {
    if (!process.env['JWT_SECRET']?.trim()) {
      process.env['JWT_SECRET'] = 'e2e-test-secret-key-not-for-production';
    }

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    prisma = app.get(PrismaService);
    jwtService = app.get(JwtService);

    const passwordHash = await argon2.hash('StrongPassword123!', {
      type: argon2.argon2id,
    });

    const orgA = await prisma.orm.public.Organization.select('id').create({
      name: 'Org A Employees E2E',
      slug: `employees-org-a-${uniqueSuffix}`,
    });
    orgAId = orgA.id;
    createdOrganizationIds.push(orgAId);

    const orgB = await prisma.orm.public.Organization.select('id').create({
      name: 'Org B Employees E2E',
      slug: `employees-org-b-${uniqueSuffix}`,
    });
    orgBId = orgB.id;
    createdOrganizationIds.push(orgBId);

    const orgAOwner = await prisma.orm.public.User.select('id').create({
      name: 'Org A Owner',
      email: `owner-a-${uniqueSuffix}@example.com`,
      passwordHash,
      role: 'OWNER',
      organizationId: orgAId,
    });
    orgAOwnerId = orgAOwner.id;
    createdUserIds.push(orgAOwnerId);

    const orgAAdmin = await prisma.orm.public.User.select('id').create({
      name: 'Org A Admin',
      email: `admin-a-${uniqueSuffix}@example.com`,
      passwordHash,
      role: 'ADMIN',
      organizationId: orgAId,
    });
    orgAAdminId = orgAAdmin.id;
    createdUserIds.push(orgAAdminId);

    const orgAAgent = await prisma.orm.public.User.select('id').create({
      name: 'Org A Agent',
      email: `agent-a-${uniqueSuffix}@example.com`,
      passwordHash,
      role: 'AGENT',
      organizationId: orgAId,
    });
    orgAAgentId = orgAAgent.id;
    createdUserIds.push(orgAAgentId);

    const orgBOwner = await prisma.orm.public.User.select('id').create({
      name: 'Org B Owner',
      email: `owner-b-${uniqueSuffix}@example.com`,
      passwordHash,
      role: 'OWNER',
      organizationId: orgBId,
    });
    orgBOwnerId = orgBOwner.id;
    createdUserIds.push(orgBOwnerId);
  });

  afterAll(async () => {
    for (const userId of createdUserIds) {
      await prisma.orm.public.User.where({ id: userId }).deleteFirst();
    }
    for (const organizationId of createdOrganizationIds) {
      await prisma.orm.public.Organization.where({
        id: organizationId,
      }).deleteFirst();
    }
    await app.close();

    if (originalJwtSecret === undefined) {
      delete process.env['JWT_SECRET'];
    } else {
      process.env['JWT_SECRET'] = originalJwtSecret;
    }
  });

  it('returns 401 when JWT is missing', async () => {
    await request(app.getHttpServer()).get('/employees').expect(401);
  });

  it('returns 401 when JWT is invalid', async () => {
    await request(app.getHttpServer())
      .get('/employees')
      .set('Authorization', 'Bearer invalid.jwt.token')
      .expect(401);
  });

  it('returns 401 when JWT is expired', async () => {
    const expiredToken = await signToken({
      sub: orgAOwnerId,
      organizationId: orgAId,
      role: 'OWNER',
      expiresIn: -10,
    });

    await request(app.getHttpServer())
      .get('/employees')
      .set('Authorization', `Bearer ${expiredToken}`)
      .expect(401);
  });

  it('returns 403 when an AGENT attempts to list employees', async () => {
    const agentToken = await signToken({
      sub: orgAAgentId,
      organizationId: orgAId,
      role: 'AGENT',
    });

    await request(app.getHttpServer())
      .get('/employees')
      .query({ role: 'OWNER', organizationId: orgBId })
      .set('Authorization', `Bearer ${agentToken}`)
      .set('x-user-role', 'OWNER')
      .expect(403);
  });

  it('allows OWNER to list only employees from their own organization with safe fields', async () => {
    const ownerToken = await signToken({
      sub: orgAOwnerId,
      organizationId: orgAId,
      role: 'OWNER',
    });

    const response = await request(app.getHttpServer())
      .get('/employees')
      .query({ organizationId: orgBId })
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('x-organization-id', orgBId)
      .expect(200);

    const employees = response.body as EmployeeApiResponse[];

    expect(employees).toHaveLength(3);
    const returnedIds = employees.map((employee) => employee.id);
    expect(returnedIds).toEqual([orgAOwnerId, orgAAdminId, orgAAgentId]);
    expect(returnedIds).not.toContain(orgBOwnerId);

    for (const employee of employees) {
      expect(Object.keys(employee).sort()).toEqual([
        'createdAt',
        'email',
        'id',
        'name',
        'role',
        'updatedAt',
      ]);
      expect(employee).not.toHaveProperty('passwordHash');
      expect(employee).not.toHaveProperty('password');
      expect(employee).not.toHaveProperty('organizationId');
    }
    expect(JSON.stringify(employees)).not.toContain('passwordHash');
    expect(JSON.stringify(employees)).not.toContain('$argon2id$');
  });

  it('allows ADMIN to list only employees from their own organization', async () => {
    const adminToken = await signToken({
      sub: orgAAdminId,
      organizationId: orgAId,
      role: 'ADMIN',
    });

    const response = await request(app.getHttpServer())
      .get('/employees')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const employees = response.body as EmployeeApiResponse[];
    const returnedIds = employees.map((employee) => employee.id);

    expect(returnedIds).toEqual([orgAOwnerId, orgAAdminId, orgAAgentId]);
    expect(returnedIds).not.toContain(orgBOwnerId);
  });

  it('isolates Organization B OWNER to only Organization B employees', async () => {
    const orgBOwnerToken = await signToken({
      sub: orgBOwnerId,
      organizationId: orgBId,
      role: 'OWNER',
    });

    const response = await request(app.getHttpServer())
      .get('/employees')
      .query({ organizationId: orgAId })
      .set('Authorization', `Bearer ${orgBOwnerToken}`)
      .expect(200);

    const employees = response.body as EmployeeApiResponse[];
    expect(employees).toHaveLength(1);
    expect(employees[0]?.id).toBe(orgBOwnerId);
  });

  describe('POST /employees', () => {
    it('returns 401 when JWT is missing', async () => {
      await request(app.getHttpServer())
        .post('/employees')
        .send({
          name: 'Unauth User',
          email: `unauth-${uniqueSuffix}@example.com`,
          password: 'StrongPassword123!',
          role: 'AGENT',
        })
        .expect(401);
    });

    it('returns 401 when JWT is invalid', async () => {
      await request(app.getHttpServer())
        .post('/employees')
        .set('Authorization', 'Bearer invalid.jwt.token')
        .send({
          name: 'Invalid Jwt User',
          email: `invalid-jwt-${uniqueSuffix}@example.com`,
          password: 'StrongPassword123!',
          role: 'AGENT',
        })
        .expect(401);
    });

    it('returns 403 when an AGENT attempts to create an employee', async () => {
      const agentToken = await signToken({
        sub: orgAAgentId,
        organizationId: orgAId,
        role: 'AGENT',
      });

      await request(app.getHttpServer())
        .post('/employees')
        .set('Authorization', `Bearer ${agentToken}`)
        .set('x-user-role', 'OWNER')
        .send({
          name: 'Agent Created',
          email: `agent-created-${uniqueSuffix}@example.com`,
          password: 'StrongPassword123!',
          role: 'AGENT',
        })
        .expect(403);
    });

    it('allows OWNER to create an ADMIN with safe fields and Argon2id password hash', async () => {
      const ownerToken = await signToken({
        sub: orgAOwnerId,
        organizationId: orgAId,
        role: 'OWNER',
      });
      const email = `created-admin-${uniqueSuffix}@example.com`;
      const password = '  StrongAdminPass123!  ';

      const response = await request(app.getHttpServer())
        .post('/employees')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: '  New Admin  ',
          email: `  ${email.toUpperCase()}  `,
          password,
          role: 'ADMIN',
        })
        .expect(201);

      const employee = response.body as EmployeeApiResponse;
      createdUserIds.push(employee.id);

      expect(Object.keys(employee).sort()).toEqual([
        'createdAt',
        'email',
        'id',
        'name',
        'role',
        'updatedAt',
      ]);
      expect(employee.name).toBe('New Admin');
      expect(employee.email).toBe(email);
      expect(employee.role).toBe('ADMIN');
      expect(employee).not.toHaveProperty('passwordHash');
      expect(employee).not.toHaveProperty('password');
      expect(employee).not.toHaveProperty('organizationId');

      const stored = await prisma.orm.public.User.where({
        id: employee.id,
      }).first();
      expect(stored).not.toBeNull();
      expect(stored!.organizationId).toBe(orgAId);
      expect(stored!.passwordHash.startsWith('$argon2id$')).toBe(true);
      await expect(argon2.verify(stored!.passwordHash, password)).resolves.toBe(
        true,
      );
    });

    it('allows OWNER to create an AGENT', async () => {
      const ownerToken = await signToken({
        sub: orgAOwnerId,
        organizationId: orgAId,
        role: 'OWNER',
      });
      const email = `owner-created-agent-${uniqueSuffix}@example.com`;

      const response = await request(app.getHttpServer())
        .post('/employees')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Owner Created Agent',
          email,
          password: 'StrongPassword123!',
          role: 'AGENT',
        })
        .expect(201);

      const employee = response.body as EmployeeApiResponse;
      createdUserIds.push(employee.id);
      expect(employee.email).toBe(email);
      expect(employee.role).toBe('AGENT');

      const stored = await prisma.orm.public.User.where({
        id: employee.id,
      }).first();
      expect(stored!.organizationId).toBe(orgAId);
    });

    it('allows ADMIN to create an AGENT in their own organization and ignores spoofed query/header organizationId', async () => {
      const adminToken = await signToken({
        sub: orgAAdminId,
        organizationId: orgAId,
        role: 'ADMIN',
      });
      const email = `admin-created-agent-${uniqueSuffix}@example.com`;

      const response = await request(app.getHttpServer())
        .post('/employees')
        .query({ organizationId: orgBId })
        .set('Authorization', `Bearer ${adminToken}`)
        .set('x-organization-id', orgBId)
        .send({
          name: 'Admin Created Agent',
          email,
          password: 'StrongPassword123!',
          role: 'AGENT',
        })
        .expect(201);

      const employee = response.body as EmployeeApiResponse;
      createdUserIds.push(employee.id);
      expect(employee.role).toBe('AGENT');

      const stored = await prisma.orm.public.User.where({
        id: employee.id,
      }).first();
      expect(stored!.organizationId).toBe(orgAId);
      expect(stored!.organizationId).not.toBe(orgBId);
    });

    it('returns 403 when ADMIN attempts to create another ADMIN', async () => {
      const adminToken = await signToken({
        sub: orgAAdminId,
        organizationId: orgAId,
        role: 'ADMIN',
      });

      await request(app.getHttpServer())
        .post('/employees')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Blocked Admin',
          email: `blocked-admin-${uniqueSuffix}@example.com`,
          password: 'StrongPassword123!',
          role: 'ADMIN',
        })
        .expect(403);
    });

    it('returns 400 when attempting to create an OWNER', async () => {
      const ownerToken = await signToken({
        sub: orgAOwnerId,
        organizationId: orgAId,
        role: 'OWNER',
      });

      await request(app.getHttpServer())
        .post('/employees')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Blocked Owner',
          email: `blocked-owner-${uniqueSuffix}@example.com`,
          password: 'StrongPassword123!',
          role: 'OWNER',
        })
        .expect(400);
    });

    it('returns 400 when client sends organizationId in request body', async () => {
      const ownerToken = await signToken({
        sub: orgAOwnerId,
        organizationId: orgAId,
        role: 'OWNER',
      });

      await request(app.getHttpServer())
        .post('/employees')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Spoofed Org Agent',
          email: `spoofed-org-${uniqueSuffix}@example.com`,
          password: 'StrongPassword123!',
          role: 'AGENT',
          organizationId: orgBId,
        })
        .expect(400);
    });

    it('returns 409 for duplicate email regardless of case or surrounding whitespace', async () => {
      const ownerToken = await signToken({
        sub: orgAOwnerId,
        organizationId: orgAId,
        role: 'OWNER',
      });

      const response = await request(app.getHttpServer())
        .post('/employees')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Duplicate Email Agent',
          email: `  AGENT-A-${uniqueSuffix.toUpperCase()}@EXAMPLE.COM  `,
          password: 'StrongPassword123!',
          role: 'AGENT',
        })
        .expect(409);

      expect((response.body as { message: string }).message).toBe(
        'Email address is already registered',
      );
    });
  });
});
