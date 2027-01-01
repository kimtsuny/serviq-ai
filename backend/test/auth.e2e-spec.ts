import { randomUUID } from 'node:crypto';
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import argon2 from 'argon2';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

interface RegisterApiResponse {
  message: string;
  data: {
    organization: {
      id: string;
      name: string;
      slug: string;
    };
    user: {
      id: string;
      name: string | null;
      email: string;
      role: 'OWNER' | 'ADMIN' | 'AGENT';
    };
  };
}

describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const createdOrganizationIds: string[] = [];
  const createdUserIds: string[] = [];

  const uniqueSuffix = randomUUID().slice(0, 8);
  const slug = `e2e-org-${uniqueSuffix}`;
  const email = `e2e-owner-${uniqueSuffix}@example.com`;
  const password = 'StrongPassword123!';

  beforeAll(async () => {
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
  });

  it('POST /auth/register creates an organization and owner with an Argon2id password hash', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        organizationName: '  Al Amal E2E Store  ',
        slug,
        ownerName: '  Ahmed Ali  ',
        ownerEmail: `  ${email.toUpperCase()}  `,
        password,
      })
      .expect(201);

    const body = response.body as RegisterApiResponse;

    expect(body.message).toBe('Organization registered successfully');
    expect(body.data.organization).toEqual({
      id: expect.any(String) as string,
      name: 'Al Amal E2E Store',
      slug,
    });
    expect(body.data.user).toEqual({
      id: expect.any(String) as string,
      name: 'Ahmed Ali',
      email,
      role: 'OWNER',
    });
    expect(body.data.user).not.toHaveProperty('passwordHash');
    expect(body.data.user).not.toHaveProperty('password');

    createdOrganizationIds.push(body.data.organization.id);
    createdUserIds.push(body.data.user.id);

    const storedUser = await prisma.orm.public.User.where({
      id: body.data.user.id,
    }).first();

    expect(storedUser).not.toBeNull();
    expect(storedUser!.organizationId).toBe(body.data.organization.id);
    expect(storedUser!.role).toBe('OWNER');
    expect(storedUser!.passwordHash.startsWith('$argon2id$')).toBe(true);
    await expect(argon2.verify(storedUser!.passwordHash, password)).resolves.toBe(
      true,
    );
  });

  it('POST /auth/register returns 409 for a duplicate organization slug', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        organizationName: 'Duplicate Slug Store',
        slug,
        ownerName: 'Second Owner',
        ownerEmail: `second-${uniqueSuffix}@example.com`,
        password,
      })
      .expect(409);

    expect((response.body as { message: string }).message).toBe(
      'Organization slug is already taken',
    );
  });

  it('POST /auth/register returns 409 for a duplicate owner email', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        organizationName: 'Duplicate Email Store',
        slug: `other-org-${uniqueSuffix}`,
        ownerName: 'Another Owner',
        ownerEmail: email.toUpperCase(),
        password,
      })
      .expect(409);

    expect((response.body as { message: string }).message).toBe(
      'Email address is already registered',
    );
  });

  it('POST /auth/register returns 400 for invalid payloads and unknown properties', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        organizationName: '   ',
        slug: 'Invalid Slug!',
        ownerName: '',
        ownerEmail: 'not-an-email',
        password: 'short',
        role: 'ADMIN',
      })
      .expect(400);
  });
});
