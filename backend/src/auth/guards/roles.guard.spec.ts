import { type ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { Roles } from '../decorators/roles.decorator.js';
import type { JwtPayload } from '../types/jwt-payload.js';
import type { AuthenticatedRequest } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';

class UnprotectedController {
  openHandler() {}
}

@Roles('OWNER', 'ADMIN')
class RoleProtectedController {
  classRolesHandler() {}

  @Roles('OWNER')
  ownerOnlyHandler() {}

  @Roles('AGENT')
  agentOnlyHandler() {}
}

function createExecutionContext<T extends object>(options: {
  controller: new () => T;
  handlerName: keyof T;
  user?: JwtPayload;
  query?: Record<string, string>;
  body?: Record<string, unknown>;
  headers?: Record<string, string>;
}): ExecutionContext {
  const descriptor = Object.getOwnPropertyDescriptor(
    options.controller.prototype as object,
    options.handlerName,
  );
  const handler = descriptor?.value as unknown;

  const request: Partial<AuthenticatedRequest> = {
    user: options.user,
    query: options.query ?? {},
    body: options.body ?? {},
    headers: options.headers ?? {},
  };

  return {
    getClass: () => options.controller,
    getHandler: () => handler,
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  let guard: RolesGuard;

  beforeEach(() => {
    guard = new RolesGuard(new Reflector());
  });

  it('allows access when no roles metadata is present', () => {
    const context = createExecutionContext({
      controller: UnprotectedController,
      handlerName: 'openHandler',
    });

    expect(guard.canActivate(context)).toBe(true);
  });

  it('allows access when the authenticated user role matches the required role', () => {
    const context = createExecutionContext({
      controller: RoleProtectedController,
      handlerName: 'ownerOnlyHandler',
      user: {
        sub: 'user-1',
        organizationId: 'org-1',
        role: 'OWNER',
      },
    });

    expect(guard.canActivate(context)).toBe(true);
  });

  it('throws ForbiddenException when the authenticated user role does not match', () => {
    const context = createExecutionContext({
      controller: RoleProtectedController,
      handlerName: 'classRolesHandler',
      user: {
        sub: 'user-1',
        organizationId: 'org-1',
        role: 'AGENT',
      },
    });

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('throws ForbiddenException when authenticated user is missing on a role-protected route', () => {
    const context = createExecutionContext({
      controller: RoleProtectedController,
      handlerName: 'classRolesHandler',
    });

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('allows any role listed in multiple allowed roles', () => {
    const ownerContext = createExecutionContext({
      controller: RoleProtectedController,
      handlerName: 'classRolesHandler',
      user: {
        sub: 'user-1',
        organizationId: 'org-1',
        role: 'OWNER',
      },
    });
    const adminContext = createExecutionContext({
      controller: RoleProtectedController,
      handlerName: 'classRolesHandler',
      user: {
        sub: 'user-2',
        organizationId: 'org-1',
        role: 'ADMIN',
      },
    });

    expect(guard.canActivate(ownerContext)).toBe(true);
    expect(guard.canActivate(adminContext)).toBe(true);
  });

  it('uses handler metadata to override class metadata', () => {
    const adminOnOwnerOnly = createExecutionContext({
      controller: RoleProtectedController,
      handlerName: 'ownerOnlyHandler',
      user: {
        sub: 'user-2',
        organizationId: 'org-1',
        role: 'ADMIN',
      },
    });
    const agentOnAgentOnly = createExecutionContext({
      controller: RoleProtectedController,
      handlerName: 'agentOnlyHandler',
      user: {
        sub: 'user-3',
        organizationId: 'org-1',
        role: 'AGENT',
      },
    });
    const ownerOnAgentOnly = createExecutionContext({
      controller: RoleProtectedController,
      handlerName: 'agentOnlyHandler',
      user: {
        sub: 'user-1',
        organizationId: 'org-1',
        role: 'OWNER',
      },
    });

    expect(() => guard.canActivate(adminOnOwnerOnly)).toThrow(
      ForbiddenException,
    );
    expect(guard.canActivate(agentOnAgentOnly)).toBe(true);
    expect(() => guard.canActivate(ownerOnAgentOnly)).toThrow(
      ForbiddenException,
    );
  });

  it('ignores role values supplied in request body, query, or headers', () => {
    const context = createExecutionContext({
      controller: RoleProtectedController,
      handlerName: 'ownerOnlyHandler',
      user: {
        sub: 'user-3',
        organizationId: 'org-1',
        role: 'AGENT',
      },
      query: { role: 'OWNER' },
      body: { role: 'OWNER' },
      headers: { 'x-user-role': 'OWNER' },
    });

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });
});
