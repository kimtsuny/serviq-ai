import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { SqlQueryError } from '@prisma/orm-family-sql/errors';
import argon2 from 'argon2';
import type { JwtPayload, UserRole } from '../auth/types/jwt-payload.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateEmployeeDto } from './dto/create-employee.dto.js';

export interface EmployeeSummary {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateEmployeeActor = Pick<JwtPayload, 'organizationId' | 'role'>;

const EMAIL_UNIQUE_CONSTRAINT = 'User_email_key';

@Injectable()
export class EmployeesService {
  private readonly logger = new Logger(EmployeesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async listByOrganization(organizationId: string): Promise<EmployeeSummary[]> {
    return this.prisma.orm.public.User.select(
      'id',
      'email',
      'name',
      'role',
      'createdAt',
      'updatedAt',
    )
      .where({ organizationId })
      .orderBy((u) => u.createdAt.asc())
      .all();
  }

  async createEmployee(
    actor: CreateEmployeeActor,
    dto: CreateEmployeeDto,
  ): Promise<EmployeeSummary> {
    if (actor.role === 'AGENT') {
      throw new ForbiddenException(
        'Insufficient permissions to create employees',
      );
    }

    if (dto.role !== 'ADMIN' && dto.role !== 'AGENT') {
      throw new BadRequestException('role must be either ADMIN or AGENT');
    }

    if (actor.role === 'ADMIN' && dto.role !== 'AGENT') {
      throw new ForbiddenException(
        'ADMIN users can only create AGENT accounts',
      );
    }

    const normalizedEmail = dto.email.trim().toLowerCase();
    const existingUser = await this.prisma.orm.public.User.select('id')
      .where({ email: normalizedEmail })
      .first();

    if (existingUser) {
      throw new ConflictException('Email address is already registered');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
    });

    try {
      return await this.prisma.orm.public.User.select(
        'id',
        'email',
        'name',
        'role',
        'createdAt',
        'updatedAt',
      ).create({
        name: dto.name,
        email: normalizedEmail,
        passwordHash,
        role: dto.role,
        organizationId: actor.organizationId,
      });
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      if (SqlQueryError.is(error) && error.sqlState === '23505') {
        if (error.constraint === EMAIL_UNIQUE_CONSTRAINT) {
          throw new ConflictException('Email address is already registered');
        }
        throw new ConflictException(
          'An employee with the provided details already exists',
        );
      }

      this.logger.error('Employee creation failed unexpectedly');
      throw new InternalServerErrorException('Unable to create employee');
    }
  }
}
