import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

const normalizeEmail = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class RegisterDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'organizationName must not be empty' })
  organizationName: string;

  @IsString()
  @IsNotEmpty({ message: 'slug must not be empty' })
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message:
      'slug must be lowercase and URL-friendly (letters, numbers, and single hyphens)',
  })
  slug: string;

  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'ownerName must not be empty' })
  ownerName: string;

  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'ownerEmail must be a valid email address' })
  @IsNotEmpty({ message: 'ownerEmail must not be empty' })
  ownerEmail: string;

  @IsString()
  @MinLength(8, { message: 'password must be at least 8 characters long' })
  password: string;
}
