import { Controller, Param, Post, Req } from '@nestjs/common';
import { LikeService } from './like.service';
import { GetUserId } from 'src/common/decorators/get.user.decorator';

@Controller('like')
export class LikeController {
  constructor(private readonly likeService: LikeService) { }

  @Post('like/:videoId')
  async likeVideo(@Param('videoId') videoId: string, @GetUserId() userId: string) {
    try {

      return await this.likeService.likeVideo(userId, videoId)
    } catch (error) {
      throw new Error(error)
    }
  }

  @Post('dis-like/:videoId')
  async disLikeVideo(@Param('videoId') videoId: string, @GetUserId() userId: string) {
    try {

      return await this.likeService.disLikeVideo(userId, videoId)
    } catch (error) {
      throw new Error(error)
    }
  }
}
