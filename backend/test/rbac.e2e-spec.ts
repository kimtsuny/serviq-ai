import { Controller, Get, type INestApplication, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { AuthModule } from '../src/auth/auth.module.js';
import { Roles } from '../src/auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../src/auth/guards/roles.guard.js';
import type { UserRole } from '../src/auth/types/jwt-payload.js';

@Controller('rbac-test')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OWNER', 'ADMIN')
class RbacTestController {
  @Get('management')
  getManagement(): { allowed: boolean } {
    return { allowed: true };
  }

  @Get('owner-only')
  @Roles('OWNER')
  getOwnerOnly(): { allowed: boolean } {
    return { allowed: true };
  }
}

@Controller('rbac-open-test')
@UseGuards(JwtAuthGuard, RolesGuard)
class RbacOpenTestController {
  @Get('any-authenticated')
  getAnyAuthenticated(): { allowed: boolean } {
    return { allowed: true };
  }
}

describe('RBAC with JwtAuthGuard and RolesGuard (e2e)', () => {
  let app: INestApplication<App>;
  let jwtService: JwtService;
  const originalJwtSecret = process.env['JWT_SECRET'];

  async function signToken(
    role: UserRole,
    expiresIn?: number,
  ): Promise<string> {
    return jwtService.signAsync(
      {
        sub: `user-${role.toLowerCase()}`,
        organizationId: 'org-e2e-1',
        role,
      },
      expiresIn === undefined ? undefined : { expiresIn },
    );
  }

  beforeAll(async () => {
    if (!process.env['JWT_SECRET']?.trim()) {
      process.env['JWT_SECRET'] = 'e2e-test-secret-key-not-for-production';
    }

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule, AuthModule],
      controllers: [RbacTestController, RbacOpenTestController],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    jwtService = app.get(JwtService);
  });

  afterAll(async () => {
    await app.close();

    if (originalJwtSecret === undefined) {
      delete process.env['JWT_SECRET'];
    } else {
      process.env['JWT_SECRET'] = originalJwtSecret;
    }
  });

  it('returns 401 when JWT is missing on a role-protected route', async () => {
    await request(app.getHttpServer()).get('/rbac-test/management').expect(401);
  });

  it('returns 401 when JWT is invalid on a role-protected route', async () => {
    await request(app.getHttpServer())
      .get('/rbac-test/management')
      .set('Authorization', 'Bearer invalid.jwt.token')
      .expect(401);
  });

  it('returns 401 when JWT is expired on a role-protected route', async () => {
    const expiredToken = await signToken('OWNER', -10);

    await request(app.getHttpServer())
      .get('/rbac-test/management')
      .set('Authorization', `Bearer ${expiredToken}`)
      .expect(401);
  });

  it('returns 403 for a valid JWT with an insufficient role', async () => {
    const agentToken = await signToken('AGENT');

    await request(app.getHttpServer())
      .get('/rbac-test/management')
      .query({ role: 'OWNER' })
      .set('Authorization', `Bearer ${agentToken}`)
      .set('x-user-role', 'OWNER')
      .expect(403);
  });

  it('returns 200 for allowed roles on class-level @Roles metadata', async () => {
    const ownerToken = await signToken('OWNER');
    const adminToken = await signToken('ADMIN');

    const ownerResponse = await request(app.getHttpServer())
      .get('/rbac-test/management')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);
    expect(ownerResponse.body).toEqual({ allowed: true });

    const adminResponse = await request(app.getHttpServer())
      .get('/rbac-test/management')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(adminResponse.body).toEqual({ allowed: true });
  });

  it('enforces handler-level @Roles metadata overriding class-level metadata', async () => {
    const ownerToken = await signToken('OWNER');
    const adminToken = await signToken('ADMIN');

    await request(app.getHttpServer())
      .get('/rbac-test/owner-only')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);

    const ownerResponse = await request(app.getHttpServer())
      .get('/rbac-test/owner-only')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);
    expect(ownerResponse.body).toEqual({ allowed: true });
  });

  it('allows any authenticated user when no @Roles metadata is present', async () => {
    const agentToken = await signToken('AGENT');

    const response = await request(app.getHttpServer())
      .get('/rbac-open-test/any-authenticated')
      .set('Authorization', `Bearer ${agentToken}`)
      .expect(200);
    expect(response.body).toEqual({ allowed: true });
  });
});
