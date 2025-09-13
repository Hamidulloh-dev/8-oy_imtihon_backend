import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { PlaylistService } from './playlist.service';
import { JwtGuard } from 'src/common/guards/jwt.guard';
import { GetUserId } from 'src/common/decorators/get.user.decorator';
import { Request } from 'express';
import { createPlaylistDto } from './dto/create.playlist.dto';
import { UpdatePlaylistDto } from './dto/update.playlist.dto';

@Controller('playlist')
@UseGuards(JwtGuard)
export class PlaylistController {
  constructor(private readonly playlistService: PlaylistService) { }

  @Get('/get')
  async getPlaylist(@GetUserId() id: string) {
    try {
      return await this.playlistService.getPlaylist(id)
    } catch (error) {
      throw new Error(error)
    }
  }

  @Get('/get/:id')
  async getPlaylistByID(@GetUserId() userId: string, @Param('id') id: string) {
    try {
      return await this.playlistService.getPlaylistById(id, userId)
    } catch (error) {
      throw new Error(error)
    }
  }

  @Post('create/playlist')
  async createPlaylist(@GetUserId() id: string, @Body() body: createPlaylistDto) {
    try {
      return await this.playlistService.createPlaylist(id, body)
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  @Put('edit/playlist/:id')
  async editPlaylistById(@Body() body: UpdatePlaylistDto, @GetUserId() userId: string, @Param('id') id: string) {
    try {
      return await this.playlistService.editPlaylist(id, body, userId)
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  @Delete('/delete/:id')
  async deletePlaylist(@Param('id') id: string, @GetUserId() userId: string) {
    try {
      return await this.playlistService.deletePlaylist(userId, id)
    } catch (error) {
      throw new Error('playlist not deleted')
    }
  }
}
