import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import {
  CredentialsDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './auth.dto.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Inscription' })
  @ApiResponse({ status: 201 })
  @ApiResponse({ status: 409 })
  register(@Body() dto: CredentialsDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Connexion' })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 401 })
  login(@Body() dto: CredentialsDto) {
    return this.authService.login(dto);
  }

  @Post('forgot-password')
  @HttpCode(200)
  @ApiOperation({ summary: 'Demander la reinitialisation du mot de passe' })
  @ApiResponse({ status: 200 })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgot(dto.email);
  }

  @Post('reset-password')
  @HttpCode(200)
  @ApiOperation({ summary: 'Reinitialiser le mot de passe avec le token' })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 400 })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.reset(dto.token, dto.password);
  }
}
