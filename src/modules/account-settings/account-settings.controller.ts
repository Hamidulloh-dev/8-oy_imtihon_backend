import { BadRequestException, Body, Controller, Put, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { JwtGuard } from 'src/common/guards/jwt.guard';
import RedisService from 'src/core/database/redis.service';
import { S3Service } from 'src/core/storage/s3/s3.service';
import { AccountSettingsService } from './account-settings.service';
import { CreateAccountSettingDto } from './dto/create-account-setting.dto';
import { isBlockedUser } from 'src/common/guards/isBlockedUser.guard';

@Controller('account-settings')
export class AccountSettingsController {
  constructor(private readonly accountSettingsService: AccountSettingsService, private redis: RedisService, private S3Service: S3Service) { }

  @Put('update-username')
  @UseGuards(isBlockedUser)
  @UseGuards(JwtGuard)
  async updateUsername(@Body() body: CreateAccountSettingDto, @Req() req: Request) {
    try {
      const id: string = req['user'].id
      const key = `username-change-lock:${id}`
      const checkUsername = await this.redis.getKey(key)
      const getTTLKey = await this.redis.getTTLKey(key)
      if (checkUsername === 'OK') return `siz faqat username ni 1 haftada bir marta yangilay olasiz siz ${getTTLKey} vaqtdan kegin uruning`
      return this.accountSettingsService.updateUsername(id, body)
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  @Put('update-channel-banner')
  @UseGuards(isBlockedUser)
  @UseGuards(JwtGuard)
  @UseInterceptors(FileInterceptor('file'))
  async updateChannel(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
    try {
      const id: string = req['user'].id
      return this.accountSettingsService.updateChannel(file,id,'file')
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  @Put('update-channel-avatar')
  @UseGuards(isBlockedUser)
  @UseGuards(JwtGuard)
  @UseInterceptors(FileInterceptor('avatar'))
  async updateAvatar(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
    try {
      const id: string = req['user'].id
      return this.accountSettingsService.updateChannel(file,id,'avatar')
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

}
