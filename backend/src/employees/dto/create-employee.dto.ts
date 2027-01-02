import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  MinLength,
} from 'class-validator';
import type { UserRole } from '../../auth/types/jwt-payload.js';

export type CreatableEmployeeRole = Exclude<UserRole, 'OWNER'>;

export const CREATABLE_EMPLOYEE_ROLES: readonly CreatableEmployeeRole[] = [
  'ADMIN',
  'AGENT',
];

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

const normalizeEmail = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class CreateEmployeeDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'name must not be empty' })
  name: string;

  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'email must be a valid email address' })
  @IsNotEmpty({ message: 'email must not be empty' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'password must be at least 8 characters long' })
  password: string;

  @IsIn(CREATABLE_EMPLOYEE_ROLES, {
    message: 'role must be either ADMIN or AGENT',
  })
  role: CreatableEmployeeRole;
}
