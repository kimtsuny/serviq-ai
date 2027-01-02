import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { JwtPayload, UserRole } from '../types/jwt-payload.js';

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

const VALID_USER_ROLES: Record<UserRole, true> = {
  OWNER: true,
  ADMIN: true,
  AGENT: true,
};

function extractBearerToken(authorization: string | undefined): string | null {
  if (typeof authorization !== 'string') {
    return null;
  }

  const [scheme, token, ...extra] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token || extra.length > 0) {
    return null;
  }

  return token;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && Object.hasOwn(VALID_USER_ROLES, value);
}

function isValidJwtPayload(payload: unknown): payload is JwtPayload {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }

  const candidate = payload as Record<string, unknown>;

  return (
    isNonEmptyString(candidate['sub']) &&
    isNonEmptyString(candidate['organizationId']) &&
    isUserRole(candidate['role'])
  );
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractBearerToken(request.headers.authorization);

    if (!token) {
      throw new UnauthorizedException('Missing or malformed authorization header');
    }

    try {
      const verified: unknown = await this.jwtService.verifyAsync(token);

      if (!isValidJwtPayload(verified)) {
        throw new UnauthorizedException('Invalid token payload');
      }

      request.user = {
        sub: verified.sub,
        organizationId: verified.organizationId,
        role: verified.role,
      };

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
