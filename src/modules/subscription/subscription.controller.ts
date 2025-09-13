import { BadRequestException, Controller, ForbiddenException, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { isBlockedUser } from 'src/common/guards/isBlockedUser.guard';
import { JwtGuard } from 'src/common/guards/jwt.guard';
import { SubscriptionService } from './subscription.service';
import { Request } from 'express';

@Controller('subscription')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) { }

  @Get('getAll/:id/subscribers')
  @UseGuards(isBlockedUser)
  @UseGuards(JwtGuard)
  async getAll(@Param('id') id: string) {
    try {
      return this.subscriptionService.getAll(id)
    } catch (error) {
      throw new ForbiddenException('channel is not found')
    }
  }

  @Post('/follow/:id/channel')
  @UseGuards(isBlockedUser)
  @UseGuards(JwtGuard)
  async follow(@Param('id') id: string, @Req() req: Request, @Query('notification') notification: string) {
    try {
      const result = notification === 'true';
      const userId: string = req['user'].id
      return await this.subscriptionService.follow(id, userId, result)
    } catch (error) {
      throw new Error(error)
    }
  }

  @Post('/un-follow/:id/channel')
  @UseGuards(JwtGuard)
  async unFollow(@Param('id') id: string, @Req() req: Request) {
    try {
      const userId: string = req['user'].id
      return await this.subscriptionService.unFollow(id, userId
      )
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  @Put('on/notification/:id/channel')
  @UseGuards(JwtGuard)
  async onNotification(@Param('id') id: string,@Req() req:Request) {
    try {
      const userId: string = req['user'].id
      return this.subscriptionService.onNotification(id,userId)
    } catch (error) {
      throw new ForbiddenException(error)
    }
  }
}
