import { Body, Controller, Post, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dto/create-auth.dto';
import VerifyOtpDto from './dto/verify.otp.dto';
import { Response } from 'express';
import { loginDto } from './dto/login.dto';
import { SendOtpForLogin } from './dto/send-otp-for-login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }
  @Post('send-otp')
  async sendOtpUser(@Body() createAuthDto:  SendOtpForLogin) {
    const response = await this.authService.sendOtpUser(createAuthDto);
    return response;
  }

    @Post('send-otp-login')
  async sendOtpLogin(@Body() createAuthDto:  SendOtpForLogin) {
    const response = await this.authService.sendOtpLogin(createAuthDto);
    return response;
  }

  @Post('verify-otp')
  async verifyOtp(@Body() data: VerifyOtpDto) {
    return await this.authService.verifyOtp(data);
  }
  @Post('register')
  async register(
    @Body() createAuthDto: CreateUserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = await this.authService.register(createAuthDto);
    res.cookie('token', token, {
      maxAge: 1.1 * 3600 * 1000,
      httpOnly: true,
    });
    return { token };
  }

  @Post('login')
  async login(@Body() loginDto: loginDto,
    @Res({ passthrough: true }) res: Response) {
    const token = await this.authService.login(loginDto)
    res.cookie('token', token, {
      maxAge: 1.1 * 3600 * 1000,
      httpOnly: true,
    })
    return { token };
  }

  

}