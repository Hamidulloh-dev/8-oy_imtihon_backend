import { Injectable } from '@nestjs/common';
import PrismaService from 'src/core/database/prisma.service';
import { videoPlaylistDto } from './dto/create-playlist.dto';

@Injectable()
export class PlaylistVideoService {
    constructor(private db: PrismaService) { }

    async uploadVideoToPlaylist(body: videoPlaylistDto, videoId: string, id: string) {
        try {
            const findPlaylist = await this.db.prisma.playlist.findUnique({ where: { id } })
            if (!findPlaylist) throw new Error()
            const createVideoPlaylist = await this.db.prisma.playlistVideo.create({ data: { ...body, videoId, playlistId: id } })
            return createVideoPlaylist
        } catch (error) {
            throw new Error(error)
        }
    }
}
