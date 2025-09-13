import { Global, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import SmsService from './sms.service';
import OtpSecurityService from './otp.security.service';
import OtpService from './otp.service';

@Global()
@Module({
  controllers: [AuthController],
  providers: [AuthService, OtpService, SmsService, OtpSecurityService],
  exports:[OtpService]
})
export class AuthModule {}
