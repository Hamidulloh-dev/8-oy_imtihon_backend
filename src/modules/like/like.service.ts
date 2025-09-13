import { Injectable } from '@nestjs/common';
import PrismaService from 'src/core/database/prisma.service';

@Injectable()
export class LikeService {
    constructor(private db: PrismaService) { }

    async likeVideo(userId: string, id: string) {
        try {
            const findVideo = await this.db.prisma.video.findUnique({
                where: {
                    id
                }
            })
            if (!findVideo) throw new Error('comment not found')
            const likedComment = await this.db.prisma.like.findFirst({
                where: {
                    userId
                }
            })
            if (likedComment) {
                await this.db.prisma.like.deleteMany({
                    where: {
                        userId
                    }
                })
                const count = await this.db.prisma.like.count({
                    where: {
                        id
                    }

                })
                await this.db.prisma.video.update({
                    where: {
                        id: id
                    },
                    data: { likesCount: count }
                })

                return findVideo
            }
            const count = await this.db.prisma.like.count({
                where: {
                    id
                }

            })
            await this.db.prisma.like.create({ data: { userId, commentId: id, type: 'LIKE' } })
            await this.db.prisma.video.update({
                where: {
                    id: id
                },
                data: { likesCount: count }
            })
            return findVideo
        } catch (error) {
            throw new Error(error)
        }
    }

    async disLikeVideo(userId: string, videoId: string) {
        try {
            const findVideo = await this.db.prisma.video.findUnique({
                where: {
                    id: videoId
                }
            })
            if (!findVideo) throw new Error('comment not found')
            const likedComment = await this.db.prisma.like.findFirst({
                where: {
                    userId
                }
            })
            if (likedComment) {
                await this.db.prisma.like.deleteMany({
                    where: {
                        userId
                    }
                })
                const count = await this.db.prisma.like.count({
                    where: {
                        videoId
                    }
                })
                await this.db.prisma.video.update({
                    where: {
                        id: videoId
                    },
                    data: { likesCount: count }
                })
                return findVideo
            }
            await this.db.prisma.like.create({ data: { userId, videoId, type: 'DISLIKE' } })
            return findVideo
        } catch (error) {
            throw new Error(error)
        }
    }
}
