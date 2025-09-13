import { Body, Controller, NotFoundException, Param, Post, Query, UseGuards } from '@nestjs/common';
import { isBlockedUser } from 'src/common/guards/isBlockedUser.guard';
import { JwtGuard } from 'src/common/guards/jwt.guard';
import { videoPlaylistDto } from './dto/create-playlist.dto';
import { PlaylistVideoService } from './playlist-video.service';

@Controller('playlist-video')
@UseGuards(isBlockedUser)
@UseGuards(JwtGuard)
export class PlaylistVideoController {
  constructor(private readonly playlistVideoService: PlaylistVideoService) { }

  @Post('upload-video/playlist/:playlistId')
  async uploadVideoToPlaylist(@Param('playlistId') id: string, @Body() body: videoPlaylistDto, @Query('videoId') videoId: string) {
    try {
      if (!videoId) throw new NotFoundException('video id is not found')
      return await this.playlistVideoService.uploadVideoToPlaylist(body,videoId,id)
    } catch (error) {
      throw new Error(error)
    }
  }

}
