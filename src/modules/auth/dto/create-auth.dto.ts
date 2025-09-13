import { IsEmail, IsOptional, IsString, IsEnum, IsBoolean, IsUUID } from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  username: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsOptional()
  @IsString()
  channelBanner?: string;

  @IsOptional()
  @IsString()
  channelDescription?: string;

  @IsOptional()
  @IsString()
  avatar?: string;

  @IsString()
  phone: string

  @IsString()
  password: string

  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @IsOptional()
  @IsBoolean()
  is_email_verified?: boolean;

  @IsOptional()
  @IsBoolean()
  is_phone_verified?: boolean;

  @IsString()
  session_token: string
}
