import type { FieldOutputTypes } from '../../prisma/contract.d.js';

export type UserRole = FieldOutputTypes['public']['User']['role'];

export interface JwtPayload {
  sub: string;
  organizationId: string;
  role: UserRole;
}
