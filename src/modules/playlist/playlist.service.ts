import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { createPlaylistDto } from './dto/create.playlist.dto';
import PrismaService from 'src/core/database/prisma.service';
import { UpdatePlaylistDto } from './dto/update.playlist.dto';

@Injectable()
export class PlaylistService {
    constructor(private db: PrismaService) { }
    async createPlaylist(id: string, body: createPlaylistDto) {
        try {
            const createPlaylist = await this.db.prisma.playlist.create({ data: { ...body, authorId: id, } })
            return createPlaylist
        } catch (error) {
            throw new Error(error)
        }
    }

    async getPlaylist(id: string) {
        try {
            const findPlaylist = await this.db.prisma.playlist.findMany({
                where: {
                    authorId: id
                }
            })
            return findPlaylist
        } catch (error) {
            throw new Error(error)
        }
    }

    async editPlaylist(id: string, body: UpdatePlaylistDto, userId: string) {
        try {
            const findPlaylist = await this.db.prisma.playlist.findUnique({
                where: {
                    id
                }
            })
            if (!findPlaylist || findPlaylist.authorId !== userId) throw new ForbiddenException('playlist not found or you dont have right for editing')
            const updatedPlaylist = await this.db.prisma.playlist.update({
                where: {
                    id
                },
                data: body
            })
            return updatedPlaylist
        } catch (error) {
            throw new Error(error)
        }
    }

    async getPlaylistById(id: string, userId: string) {
        try {
            const findPlaylist = await this.db.prisma.playlist.findUnique({
                where: {
                    id
                }
            })
            if (
                !findPlaylist ||
                (findPlaylist.visibility !== 'PUBLIC' && findPlaylist.authorId !== userId)
            ) {
                throw new BadRequestException("You don't have the right to get this playlist or it doesn't exist");
            }
            return findPlaylist
        } catch (error) {
            throw new Error(error)
        }
    }

    async deletePlaylist(userId: string, id: string) {
        try {
            const findPlaylist = await this.db.prisma.playlist.findUnique({ where: { id } })
            if (!findPlaylist || findPlaylist.authorId !== userId) throw new ForbiddenException()
            await this.db.prisma.playlist.delete({
                where: {
                    id
                }
            })
            return {
                message: 'barchasi muvafaqiyatli ochirildi'
            }
        } catch (error) {
            throw new NotFoundException(error)
        }
    }
}
