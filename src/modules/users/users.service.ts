import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import PrismaService from 'src/core/database/prisma.service';
import OtpService from '../auth/otp.service';
import { ConfigService } from '@nestjs/config';
import { ResendService } from 'nestjs-resend';
import RedisService from 'src/core/database/redis.service';


@Injectable()
export class UsersService {
  private readonly MAX_DURATION_LINK: number = 86400;
  constructor(private db: PrismaService, private otpService: OtpService, private readonly configService: ConfigService, private resendService: ResendService, private redisService: RedisService) { }

  async getMe(id: string) {
    try {
      const user = await this.db.prisma.user.findUnique({
        where: {
          id
        }
      }) as Object
      return user
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  async blockUserById(id: string) {
    try {
      await this.db.prisma.user.update({
        where: {
          id
        },
        data: {
          isBlocked: true
        }
      })
      return true
    } catch (error) {
      throw new NotFoundException()
    }
  }

  async verifyUserById(id: string) {
    try {
      await this.db.prisma.user.update({
        where: {
          id
        },
        data: {
          isBlocked: false
        }
      })
    } catch (error) {
      throw new NotFoundException(error)
    }
  }

  async getUserByQuery(
    limit: string,
    page: string,
    search: string,
    status: string,
  ): Promise<{ data: any[]; total: number }> {
    const take = parseInt(limit) || 10;
    const skip = ((parseInt(page) || 1) - 1) * take;

    const where: any = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status === 'blocked') {
      where.isBlocked = true;
    } else if (status === 'active') {
      where.isBlocked = false;
    }

    const [users, total] = await this.db.prisma.$transaction([
      this.db.prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.db.prisma.user.count({ where }),
    ]);

    return { data: users, total };
  }


  async sendEmailLink(email: string) {
    const token = this.otpService.getSessionToken();

    await this.sendEmailToken(token, email);

    const url = `http://${this.configService.get('HOST_EMAIL_URL') as string}:4000/api/user/verify-email?token=${token}`;

    const fromEmail = this.configService.get('HOST_EMAIL') as string;

    try {
      await this.resendService.send({
        from: fromEmail,
        to: email,
        subject: 'Hello Word',
        html: ` <a href=${url} style="display: inline-block;
        padding: 10px 20px;
        background-color: blue;
        color: white;
        text-decoration: none;
        border: 2px solid blue;
        border-radius: 5px;">
        Tasdiqlash
        </a>`,
      });

      return token;
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  async sendEmailToken(token: string, email: string) {
    const key = `email_verify:${token}`;

    await this.redisService.redis.setex(
      key,
      this.MAX_DURATION_LINK,
      JSON.stringify({
        email,
        createdAt: new Date(),
      }),
    );
  }

  async getEmailToken(token: string) {
    const key = `email_verify:${token}`;

    return await this.redisService.getKey(key);
  }
}

