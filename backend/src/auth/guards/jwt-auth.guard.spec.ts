import { type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  type AuthenticatedRequest,
  JwtAuthGuard,
} from './jwt-auth.guard.js';

function createExecutionContext(authorization?: string): {
  context: ExecutionContext;
  request: Partial<AuthenticatedRequest>;
} {
  const request: Partial<AuthenticatedRequest> = {
    headers: authorization === undefined ? {} : { authorization },
  };

  const context = {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;

  return { context, request };
}

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let verifyAsync: ReturnType<typeof vi.fn<(token: string) => Promise<unknown>>>;

  beforeEach(() => {
    verifyAsync = vi.fn<(token: string) => Promise<unknown>>();
    const jwtService = { verifyAsync } as unknown as JwtService;
    guard = new JwtAuthGuard(jwtService);
  });

  it('allows access and attaches the verified payload to request.user for a valid JWT', async () => {
    verifyAsync.mockResolvedValue({
      sub: 'user-uuid-1',
      organizationId: 'org-uuid-1',
      role: 'OWNER',
      iat: 1700000000,
      exp: 1700000900,
    });

    const { context, request } = createExecutionContext(
      'Bearer valid.jwt.token',
    );

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(verifyAsync).toHaveBeenCalledWith('valid.jwt.token');
    expect(request.user).toEqual({
      sub: 'user-uuid-1',
      organizationId: 'org-uuid-1',
      role: 'OWNER',
    });
  });

  it('rejects requests with a missing Authorization header with 401', async () => {
    const { context, request } = createExecutionContext(undefined);

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(verifyAsync).not.toHaveBeenCalled();
    expect(request.user).toBeUndefined();
  });

  it.each([
    'valid.jwt.token',
    'Basic valid.jwt.token',
    'bearer valid.jwt.token',
    'Bearer',
    'Bearer ',
    'Bearer token extra',
    'Bearer  valid.jwt.token',
  ])('rejects malformed Authorization header (%j) with 401', async (header) => {
    const { context, request } = createExecutionContext(header);

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(verifyAsync).not.toHaveBeenCalled();
    expect(request.user).toBeUndefined();
  });

  it('rejects an invalid JWT with 401', async () => {
    verifyAsync.mockRejectedValue(new Error('invalid signature'));

    const { context, request } = createExecutionContext(
      'Bearer invalid.jwt.token',
    );

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(request.user).toBeUndefined();
  });

  it('rejects an expired JWT with 401', async () => {
    const expiredError = new Error('jwt expired');
    expiredError.name = 'TokenExpiredError';
    verifyAsync.mockRejectedValue(expiredError);

    const { context, request } = createExecutionContext(
      'Bearer expired.jwt.token',
    );

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(request.user).toBeUndefined();
  });

  it.each([
    null,
    'not-an-object',
    {},
    { organizationId: 'org-uuid-1', role: 'OWNER' },
    { sub: '   ', organizationId: 'org-uuid-1', role: 'OWNER' },
    { sub: 'user-uuid-1', role: 'OWNER' },
    { sub: 'user-uuid-1', organizationId: '', role: 'OWNER' },
    { sub: 'user-uuid-1', organizationId: 'org-uuid-1' },
    { sub: 'user-uuid-1', organizationId: 'org-uuid-1', role: 'SUPERADMIN' },
    { sub: 'user-uuid-1', organizationId: 'org-uuid-1', role: 'toString' },
    { sub: 123, organizationId: 'org-uuid-1', role: 'AGENT' },
  ])('rejects invalid payload claims (%j) with 401', async (payload) => {
    verifyAsync.mockResolvedValue(payload);

    const { context, request } = createExecutionContext(
      'Bearer valid.signature.bad-claims',
    );

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(request.user).toBeUndefined();
  });
});
