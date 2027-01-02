import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { CreateEmployeeDto } from './create-employee.dto.js';

describe('CreateEmployeeDto', () => {
  it('trims name, normalizes email, and does not trim password', async () => {
    const dto = plainToInstance(CreateEmployeeDto, {
      name: '  Sara Ahmed  ',
      email: '  Sara.Ahmed@Example.COM  ',
      password: '  StrongPassword123!  ',
      role: 'AGENT',
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
    expect(dto.name).toBe('Sara Ahmed');
    expect(dto.email).toBe('sara.ahmed@example.com');
    expect(dto.password).toBe('  StrongPassword123!  ');
    expect(dto.role).toBe('AGENT');
  });

  it('rejects OWNER as a role', async () => {
    const dto = plainToInstance(CreateEmployeeDto, {
      name: 'Second Owner',
      email: 'owner2@example.com',
      password: 'StrongPassword123!',
      role: 'OWNER',
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'role')).toBe(true);
  });

  it('rejects empty name, invalid email, short password, and unknown role', async () => {
    const dto = plainToInstance(CreateEmployeeDto, {
      name: '   ',
      email: 'not-an-email',
      password: 'short',
      role: 'SUPERADMIN',
    });

    const errors = await validate(dto);
    const properties = errors.map((error) => error.property).sort();

    expect(properties).toEqual(['email', 'name', 'password', 'role']);
  });
});
