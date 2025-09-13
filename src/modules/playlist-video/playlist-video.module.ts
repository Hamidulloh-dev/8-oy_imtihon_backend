import { Module } from '@nestjs/common';
import { PlaylistVideoService } from './playlist-video.service';
import { PlaylistVideoController } from './playlist-video.controller';

@Module({
  controllers: [PlaylistVideoController],
  providers: [PlaylistVideoService],
})
export class PlaylistVideoModule {}
