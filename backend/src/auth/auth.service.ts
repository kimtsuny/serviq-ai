import {
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { SqlQueryError } from '@prisma/orm-family-sql/errors';
import argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import type { JwtPayload, UserRole } from './types/jwt-payload.js';

export type { JwtPayload } from './types/jwt-payload.js';

export const ACCESS_TOKEN_EXPIRES_IN_SECONDS = 900;

export interface RegisterResponse {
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
      role: UserRole;
    };
  };
}

export interface LoginResponse {
  message: string;
  data: {
    accessToken: string;
    tokenType: 'Bearer';
    expiresIn: number;
    user: {
      id: string;
      name: string | null;
      email: string;
      role: UserRole;
      organizationId: string;
    };
  };
}

const SLUG_UNIQUE_CONSTRAINT = 'Organization_slug_key';
const EMAIL_UNIQUE_CONSTRAINT = 'User_email_key';
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<LoginResponse> {
    const user = await this.prisma.orm.public.User.select(
      'id',
      'email',
      'name',
      'passwordHash',
      'role',
      'organizationId',
    )
      .where({ email: dto.email })
      .first();

    if (!user) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }

    const isPasswordValid = await argon2.verify(
      user.passwordHash,
      dto.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }

    const payload: JwtPayload = {
      sub: user.id,
      organizationId: user.organizationId,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      message: 'Login successful',
      data: {
        accessToken,
        tokenType: 'Bearer',
        expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          organizationId: user.organizationId,
        },
      },
    };
  }

  async register(dto: RegisterDto): Promise<RegisterResponse> {
    const existingOrganization = await this.prisma.orm.public.Organization.select(
      'id',
    )
      .where({ slug: dto.slug })
      .first();

    if (existingOrganization) {
      throw new ConflictException('Organization slug is already taken');
    }

    const existingUser = await this.prisma.orm.public.User.select('id')
      .where({ email: dto.ownerEmail })
      .first();

    if (existingUser) {
      throw new ConflictException('Email address is already registered');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
    });

    try {
      const { organization, user } = await this.prisma.client.transaction(
        async (tx) => {
          const createdOrganization = await tx.orm.public.Organization.select(
            'id',
            'name',
            'slug',
          ).create({
            name: dto.organizationName,
            slug: dto.slug,
          });

          const createdUser = await tx.orm.public.User.select(
            'id',
            'name',
            'email',
            'role',
          ).create({
            name: dto.ownerName,
            email: dto.ownerEmail,
            passwordHash,
            role: 'OWNER',
            organizationId: createdOrganization.id,
          });

          return {
            organization: createdOrganization,
            user: createdUser,
          };
        },
      );

      return {
        message: 'Organization registered successfully',
        data: {
          organization: {
            id: organization.id,
            name: organization.name,
            slug: organization.slug,
          },
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
        },
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      if (SqlQueryError.is(error) && error.sqlState === '23505') {
        if (error.constraint === SLUG_UNIQUE_CONSTRAINT) {
          throw new ConflictException('Organization slug is already taken');
        }
        if (error.constraint === EMAIL_UNIQUE_CONSTRAINT) {
          throw new ConflictException('Email address is already registered');
        }
        throw new ConflictException(
          'An organization or user with the provided details already exists',
        );
      }

      this.logger.error('Organization registration failed unexpectedly');
      throw new InternalServerErrorException(
        'Unable to complete registration',
      );
    }
  }
}
