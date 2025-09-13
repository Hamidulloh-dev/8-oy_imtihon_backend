import { ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import PrismaService from 'src/core/database/prisma.service';
import { CreateCommentDto } from './dto/write-comment.dto';

@Injectable()
export class CommentsService {
  constructor(private db: PrismaService) { }
  async getComment(id: string, userId: string) {
    try {
      const getComment = await this.db.prisma.comment.findMany({
        where: {
          videoId: id
        },
        orderBy: {
          authorId: 'asc',
        }
      })
      return getComment
    } catch (error) {
    }
  }

  async writeComment(id: string, userId: string, data: CreateCommentDto) {
    try {
      const findVideo = await this.db.prisma.video.findUnique({ where: { id } })
      if (!findVideo) throw new NotFoundException('video not found')
      const comment = await this.db.prisma.comment.create({
        data: {
          ...data,
          videoId: id,
          authorId: userId
        }
      })
      const count = await this.db.prisma.comment.count({
        where: {
          videoId: id
        }
      })
      await this.db.prisma.video.update({
        where: {
          id
        },
        data: {
          commentsCount: count
        }
      })
      return comment
    } catch (error) {
      throw new InternalServerErrorException(error)
    }
  }

  async editComment(videoId: string, commentId: string, userId: string, data: CreateCommentDto) {
    try {
      const findVideo = await this.db.prisma.video.findUnique({
        where: {
          id: videoId
        }
      })
      if (!findVideo) throw new NotFoundException('video doesn`t exist or deleted the server')
      const findComment = await this.db.prisma.comment.findUnique({
        where: {
          id: commentId
        }
      })
      if (!findComment) throw new NotFoundException('comment not found')
      if (findComment.authorId !== userId) throw new ForbiddenException('you don`t have right for editing this comment')
      const editedComment = await this.db.prisma.comment.update({
        where: {
          id: commentId
        },
        data
      })
      return editedComment
    } catch (error) {
      throw new InternalServerErrorException(error)
    }
  }


  async deleteComment(userId: string, videoId: string, commentId: string) {
    try {
      const findVideo = await this.db.prisma.video.findUnique({
        where: {
          id: videoId
        }
      })
      if (!findVideo) throw new NotFoundException('video doesn`t exist or deleted the server')
      const findComment = await this.db.prisma.comment.findUnique({
        where: {
          id: commentId
        }
      })
      if (!findComment) throw new NotFoundException('comment not found')
      if (findComment.authorId !== userId) throw new ForbiddenException('you don`t have right for editing this comment')
      const deletedComment = await this.db.prisma.comment.delete({
        where: { id: commentId }
      })
      const count = await this.db.prisma.comment.count({
        where: {
          videoId
        }
      })
      await this.db.prisma.video.update({
        where: {
          id: videoId
        },
        data: {
          commentsCount: count
        }
      })
      return deletedComment
    } catch (error) {
      throw new InternalServerErrorException(error)
    }
  }

  async deleteCommentByAuthor(userId: string, videoId: string, commentId: string) {
    try {
      const findVideo = await this.db.prisma.video.findUnique({
        where: {
          id: videoId
        }
      })
      if (!findVideo) throw new NotFoundException('video doesn`t exist or deleted the server')
      if (findVideo.authorId !== userId) throw new Error('you dont have a right for delete')
      const deletedComment = await this.db.prisma.comment.delete({
        where: { id: commentId }
      })
      const count = await this.db.prisma.comment.count({
        where: {
          videoId
        }
      })
      await this.db.prisma.video.update({
        where: {
          id: videoId
        },
        data: {
          commentsCount: count
        }
      })
      return deletedComment
    } catch (error) {
      throw new InternalServerErrorException(error)
    }
  }

  async getCommentById(id: string) {
    try {
      return await this.db.prisma.comment.findUnique({
        where: {
          id
        }
      })
    } catch (error) {
      throw new NotFoundException(error)
    }
  }

  async likeComment(userId: string, id: string) {
    try {
      const findComment = await this.db.prisma.comment.findUnique({
        where: {
          id
        }
      })
      if (!findComment) throw new Error('comment not found')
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
        await this.db.prisma.comment.update({
          where: {
            id: id
          },
          data: { likesCount: count }
        })

        return findComment
      }
      const count = await this.db.prisma.like.count({
        where: {
          id
        }

      })
      await this.db.prisma.like.create({ data: { userId, commentId: id, type: 'LIKE' } })
      await this.db.prisma.comment.update({
        where: {
          id: id
        },
        data: { likesCount: count }
      })
      return findComment
    } catch (error) {
      throw new Error(error)
    }
  }

  async disLikeComment(userId: string, commentId: string) {
    try {
      const findComment = await this.db.prisma.comment.findUnique({
        where: {
          id: commentId
        }
      })
      if (!findComment) throw new Error('comment not found')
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
            commentId
          }
        })
        await this.db.prisma.comment.update({
          where: {
            id: commentId
          },
          data: { likesCount: count }
        })
        return findComment
      }
      await this.db.prisma.like.create({ data: { userId, commentId, type: 'DISLIKE' } })
      return findComment
    } catch (error) {
      throw new Error(error)
    }
  }

}
