import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import PrismaService from 'src/core/database/prisma.service';
import OtpService from './otp.service';
import bcrypt from 'bcrypt';
import VerifyOtpDto from './dto/verify.otp.dto';
import { CreateUserDto } from './dto/create-auth.dto';
import { loginDto } from './dto/login.dto';
import { SendOtpForLogin } from './dto/send-otp-for-login.dto';


@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private db: PrismaService,
    private otpService: OtpService,
  ) { }
  async sendOtpUser(createAuthDto: SendOtpForLogin) {
    const findUser = await this.db.prisma.user.findFirst({
      where: {
        phone: createAuthDto.phone,
      },
    });
    if (findUser) throw new ConflictException('phone_number already exists');
    const phoneNumber = createAuthDto.phone;
    const res = await this.otpService.sendOtp(phoneNumber);
    console.log(res);
    
    if (!res) throw new InternalServerErrorException('Server error');
    return {
      message: 'code sended',
    };
  }

  async sendOtpLogin(createAuthDto: SendOtpForLogin) {
    const findUser = await this.db.prisma.user.findFirst({
      where: {
        phone: createAuthDto.phone,
      },
    });
    if (!findUser) throw new ConflictException('phone_number is not exists');
    const phoneNumber = createAuthDto.phone;
    const res = await this.otpService.sendOtp(phoneNumber);

    if (!res) throw new InternalServerErrorException('Server error');
    return {
      message: 'code sended',
    };
  }

  async verifyOtp(data: VerifyOtpDto) {
    const key = `user:${data.phone}`;
    const sessionToken = await this.otpService.verifyOtpSendedUser(
      key,
      data.code,
      data.phone,
    );
    return {
      message: 'success',
      statusCode: 200,
      session_token: sessionToken,
    };
  }

  async register(createAuthDto: CreateUserDto) {
    const findUser = await this.db.prisma.user.findFirst({
      where: {
        phone: createAuthDto.phone,
      },
    });
    if (findUser) throw new ConflictException('phone_number already exists');
    const key = `session_token:${createAuthDto.phone}`;
    await this.otpService.checkSessionTokenUser(
      key,
      createAuthDto.session_token,
    );
    createAuthDto.password = await bcrypt.hash(createAuthDto.password, 12);
    const {session_token,...result} = createAuthDto
    const user = await this.db.prisma.user.create({
      data: result,
    });
    const token = this.jwtService.sign({ user_id: user.id });
    await this.otpService.delSessionTokenUser(key);
    return token;
  }
  async login(loginDto: loginDto) {
    const findUser = await this.db.prisma.user.findFirst({
      where: {
        phone: loginDto.phone,
      },
    });
    if (!findUser) throw new ConflictException('phone_number is not registered');
    const key = `session_token:${loginDto.phone}`;
    await this.otpService.checkSessionTokenUser(
      key,
      loginDto.session_token,
    );
    const { password,totalViews, ...result } = findUser
    const token = this.jwtService.sign(result)
    return token
  }
}
