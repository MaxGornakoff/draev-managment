import { IsEmail, IsString, IsOptional, IsEnum } from 'class-validator';

export class UpdateUserDto {
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsEnum(['WORKER', 'MANAGER', 'ADMIN'])
  @IsOptional()
  role?: 'WORKER' | 'MANAGER' | 'ADMIN';
}
