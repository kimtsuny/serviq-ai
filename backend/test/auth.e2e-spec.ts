import { randomUUID } from 'node:crypto';
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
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

interface LoginApiResponse {
  message: string;
  data: {
    accessToken: string;
    tokenType: 'Bearer';
    expiresIn: number;
    user: {
      id: string;
      name: string | null;
      email: string;
      role: 'OWNER' | 'ADMIN' | 'AGENT';
      organizationId: string;
    };
  };
}

interface DecodedJwt {
  sub: string;
  organizationId: string;
  role: 'OWNER' | 'ADMIN' | 'AGENT';
  iat: number;
  exp: number;
}

describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;
  const createdOrganizationIds: string[] = [];
  const createdUserIds: string[] = [];
  const originalJwtSecret = process.env['JWT_SECRET'];

  const uniqueSuffix = randomUUID().slice(0, 8);
  const slug = `e2e-org-${uniqueSuffix}`;
  const email = `e2e-owner-${uniqueSuffix}@example.com`;
  const password = 'StrongPassword123!';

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

  it('POST /auth/login authenticates valid credentials and returns a Bearer HS256 JWT', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: `  ${email.toUpperCase()}  `,
        password,
      })
      .expect(200);

    const body = response.body as LoginApiResponse;

    expect(body.message).toBe('Login successful');
    expect(body.data.tokenType).toBe('Bearer');
    expect(body.data.expiresIn).toBe(900);
    expect(typeof body.data.accessToken).toBe('string');
    expect(body.data.user).toEqual({
      id: createdUserIds[0],
      name: 'Ahmed Ali',
      email,
      role: 'OWNER',
      organizationId: createdOrganizationIds[0],
    });
    expect(body.data.user).not.toHaveProperty('passwordHash');
    expect(body.data.user).not.toHaveProperty('password');

    const [headerSegment] = body.data.accessToken.split('.');
    const header = JSON.parse(
      Buffer.from(headerSegment!, 'base64url').toString('utf8'),
    ) as { alg: string };
    expect(header.alg).toBe('HS256');

    const decoded = await jwtService.verifyAsync<DecodedJwt>(
      body.data.accessToken,
      {
        secret: process.env['JWT_SECRET'],
        algorithms: ['HS256'],
      },
    );
    expect(decoded.sub).toBe(createdUserIds[0]);
    expect(decoded.organizationId).toBe(createdOrganizationIds[0]);
    expect(decoded.role).toBe('OWNER');
    expect(decoded.exp - decoded.iat).toBe(900);
    expect(decoded).not.toHaveProperty('password');
    expect(decoded).not.toHaveProperty('passwordHash');
  });

  it('POST /auth/login returns 401 for a nonexistent user', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: `missing-${uniqueSuffix}@example.com`,
        password,
      })
      .expect(401);

    expect((response.body as { message: string }).message).toBe(
      'Invalid email or password',
    );
  });

  it('POST /auth/login returns 401 for an incorrect password', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email,
        password: 'WrongPassword123!',
      })
      .expect(401);

    expect((response.body as { message: string }).message).toBe(
      'Invalid email or password',
    );
  });

  it('POST /auth/login returns 400 for an invalid request body', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'not-an-email',
        password: '',
      })
      .expect(400);
  });

  it('POST /auth/login returns 400 when unknown properties are provided', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email,
        password,
        role: 'OWNER',
      })
      .expect(400);
  });

  describe('GET /auth/me', () => {
    it('returns 200 and the authenticated user identity for a valid Bearer token', async () => {
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password })
        .expect(200);

      const { accessToken } = (loginResponse.body as LoginApiResponse).data;

      const meResponse = await request(app.getHttpServer())
        .get('/auth/me')
        .query({
          sub: 'spoofed-user-id',
          organizationId: 'spoofed-org-id',
          role: 'AGENT',
        })
        .set('Authorization', `Bearer ${accessToken}`)
        .set('x-organization-id', 'spoofed-org-id')
        .expect(200);

      expect(meResponse.body).toEqual({
        sub: createdUserIds[0],
        organizationId: createdOrganizationIds[0],
        role: 'OWNER',
      });
      expect(meResponse.body).not.toHaveProperty('passwordHash');
      expect(meResponse.body).not.toHaveProperty('password');
    });

    it('returns 401 when the Authorization header is missing', async () => {
      await request(app.getHttpServer()).get('/auth/me').expect(401);
    });

    it('returns 401 when the Bearer prefix is missing', async () => {
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password })
        .expect(200);

      const { accessToken } = (loginResponse.body as LoginApiResponse).data;

      await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', accessToken)
        .expect(401);
    });

    it('returns 401 for an invalid token', async () => {
      await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token')
        .expect(401);
    });

    it('returns 401 for an expired token', async () => {
      const expiredToken = await jwtService.signAsync(
        {
          sub: createdUserIds[0],
          organizationId: createdOrganizationIds[0],
          role: 'OWNER',
        },
        {
          secret: process.env['JWT_SECRET'],
          algorithm: 'HS256',
          expiresIn: -10,
        },
      );

      await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);
    });
  });
});
