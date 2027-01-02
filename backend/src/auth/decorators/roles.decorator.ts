import { type CustomDecorator, SetMetadata } from '@nestjs/common';
import type { UserRole } from '../types/jwt-payload.js';

export const ROLES_KEY = 'roles' as const;

export const Roles = (
  ...roles: [UserRole, ...UserRole[]]
): CustomDecorator<typeof ROLES_KEY> => SetMetadata(ROLES_KEY, roles);
