import { BadRequestException, Body, Controller, Delete, Get, InternalServerErrorException, NotFoundException, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { isBlockedUser } from 'src/common/guards/isBlockedUser.guard';
import { JwtGuard } from 'src/common/guards/jwt.guard';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/write-comment.dto';

@Controller('comments')
@UseGuards(isBlockedUser)
@UseGuards(JwtGuard)
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) { }

  @Get('/get/:id/video')
  async getComment(@Req() req: Request, @Param('id') id: string) {
    try {
      const userId: string = req['user'].id
      return await this.commentsService.getComment(id, userId)
    } catch (error) {
      throw new InternalServerErrorException(error)
    }
  }

  @Post('/write/:id/video')
  async writeComment(@Req() req: Request, @Param('id') id: string, @Body() data: CreateCommentDto) {
    try {
      const userId: string = req['user'].id
      return await this.commentsService.writeComment(id, userId, data)
    } catch (error) {
      throw new InternalServerErrorException(error)
    }
  }

  // nega comment id nixam beryapman chunki bitta foydalanuvchi bir nechta comment yozishi mumkun va topaolmas ligi mumkun 
  @Put('/video/:videoId/comment/:commentId')
  async editComment(@Param('videoId') videoId: string, @Param('commentId') commentId: string, @Req() req: Request, @Body() data: CreateCommentDto) {
    try {
      const userId: string = req['user'].id
      return await this.commentsService.editComment(videoId, commentId, userId, data)
    } catch (error) {
      throw new InternalServerErrorException(error)
    }
  }

  @Delete('/video/:videoId/comment/:commentId')
  async deleteComment(@Param('videoId') videoId: string, @Param('commentId') commentId: string, @Req() req: Request) {
    try {
      const userId: string = req['user'].id
      return await this.commentsService.deleteComment(userId, videoId, commentId)
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  async deleteCommentByAuthor(@Param('videoId') videoId: string, @Param('commentId') commentId: string, @Req() req: Request) {
    try {
      const userId: string = req['user'].id
      return await this.commentsService.deleteCommentByAuthor(userId, videoId, commentId)
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  @Get(':id')
  async getCommentById(@Param('id') id: string) {
    try {
      return await this.commentsService.getCommentById(id)
    } catch (error) {
      throw new NotFoundException(error)
    }
  }

  @Post('like/:commentId')
  async likeComment(@Param('commentId') commentId: string, @Req() req: Request) {
    try {
      const userId: string = req['user'].id
      return await this.commentsService.likeComment(userId,commentId)
    } catch (error) {
      throw new Error(error)
    }
  }

  @Post('dis-like/:commentId')
  async disLikeComment(@Param('commentId') commentId: string, @Req() req: Request) {
    try {
      const userId: string = req['user'].id
      return await this.commentsService.disLikeComment(userId,commentId)
    } catch (error) {
      throw new Error(error)
    }
  }
}
