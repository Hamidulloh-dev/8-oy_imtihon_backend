import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import PrismaService from 'src/core/database/prisma.service';
import RedisService from 'src/core/database/redis.service';
import { S3Service } from 'src/core/storage/s3/s3.service';
import { CreateAccountSettingDto } from './dto/create-account-setting.dto';

@Injectable()
export class AccountSettingsService {

  constructor(private db: PrismaService, private redis: RedisService, private S3Service: S3Service) { }

  async updateChannel(file: Express.Multer.File, id: string, a: string) {
    try {
      const url = await this.S3Service.uploadFile(file, 'images')
      if (a === 'avatar') {
        const create = await this.db.prisma.user.update({
          where: { id },
          data: {
            avatar: url.url
          }
        })
        return create
      }
      const create = await this.db.prisma.user.update({
        where: { id },
        data: {
          channelBanner: url.url
        }
      })
      return create
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  async updateUsername(id: string, body: CreateAccountSettingDto) {
    try {
      const findUser = await this.db.prisma.user.findUnique({
        where: { id }
      })
      if (!findUser) throw new InternalServerErrorException('user is not found')
      const updateUsername = await this.db.prisma.user.update({
        where: {
          id
        },
        data: body,
        select: {
          avatar: true,
          channelBanner: true,
          channelDescription: true,
          firstName: true,
          username: true,
        }
      })
      const key = `username-change-lock:${id}`
      const blockUpdateUsername = await this.redis.redis.setex(key, 60 * 60 * 24 * 7, 'true')
      return updateUsername
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

}
