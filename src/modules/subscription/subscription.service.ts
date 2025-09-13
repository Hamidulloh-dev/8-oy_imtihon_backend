import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import PrismaService from 'src/core/database/prisma.service';

@Injectable()
export class SubscriptionService {
  constructor(private db: PrismaService) { }
  async getAll(id: string) {
    try {
      const user = await this.db.prisma.subscription.aggregate({
        where: {
          channelId: id
        },
        _count: {
          channelId: true
        }
      })
      const { _count: { channelId } } = user
      return channelId
    } catch (error) {
      throw new ForbiddenException()
    }
  }

  async follow(id: string, userId: string, notification: boolean) {
    try {
      const follow = await this.db.prisma.subscription.create({
        data: {
          channelId: id,
          subscriberId: userId,
          notificationsEnabled: notification
        },
        include: {
          channel: {
            select: {
              firstName: true,
              username: true,
              subscribers: true
            }
          }
        }
      })
      const count = await this.db.prisma.subscription.count({
        where: {
          channelId: userId
        }
      })
      await this.db.prisma.user.update({
        where: {
          id: userId
        },
        data: { subscribersCount: count }
      })
      return follow
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  async unFollow(id: string, userId: string) {
    try {
      const unFollow = await this.db.prisma.subscription.delete({
        where: {
          subscriberId_channelId: {
            subscriberId: userId,
            channelId: id,
          },
        }
      })
      const count = await this.db.prisma.subscription.count({
        where: {
          channelId: userId
        }
      })
      await this.db.prisma.user.update({
        where: {
          id: userId
        },
        data: { subscribersCount: count }
      })
      return unFollow
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  async onNotification(id: string, userId: string) {
    try {
      const checkFollow = await this.db.prisma.subscription.findUnique({
        where: {
          subscriberId_channelId: {
            channelId: id,
            subscriberId: userId
          }
        }
      })
      if (!checkFollow) {
        const follow = await this.db.prisma.subscription.create({
          data: {
            channelId: id,
            subscriberId: userId,
            notificationsEnabled: true
          }
        })
        return follow
      }
      const follow = await this.db.prisma.subscription.update({
        where: {
          subscriberId_channelId: {
            channelId: id,
            subscriberId: userId,
          }
        },
        data: { notificationsEnabled: true }
      })
      return follow
    } catch (error) {
      throw new ForbiddenException('channel not found')
    }
  }

}