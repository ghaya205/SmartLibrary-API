import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CredentialsDto {
  @ApiProperty({ example: 'student@example.test' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Student123!', format: 'password' })
  @IsString()
  @MinLength(8)
  password: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'student@example.test' })
  @IsEmail()
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty()
  @IsString()
  token: string;

  @ApiProperty({ example: 'NewStudent123!', format: 'password' })
  @IsString()
  @MinLength(8)
  password: string;
}
