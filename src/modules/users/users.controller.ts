import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException, UseGuards, Req, NotFoundException, SetMetadata, Query, Search } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtGuard } from 'src/common/guards/jwt.guard';
import { Request } from 'express';
import { RoleGuard } from 'src/common/guards/role.guard';


@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Get('/me')
  @UseGuards(JwtGuard)
  async getMe(@Req() req: Request) {
    try {
      const id: string = req['users'].id
      return this.usersService.getMe(id)
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  @Get('/admin/user')
  @UseGuards(RoleGuard)
  @UseGuards(JwtGuard)
  @SetMetadata('roles', ['ADMIN'])
  async getUserByQuery(
    @Query('limit') limit: string,
    @Query('page') page: string,
    @Query('search') search: string,
    @Query('status') status: string
  ) {
    try {
      const user: {} = await this.usersService.getUserByQuery(limit, page, search, status)
      return user
    } catch (error) {
      throw new BadRequestException(error)
    }
  }

  @Patch('/admin/users/:id/block')
  @UseGuards(RoleGuard)
  @UseGuards(JwtGuard)
  @SetMetadata('roles', ['ADMIN'])
  async blockUserById(@Param('id') id: string) {
    try {
      await this.usersService.blockUserById(id)
      return {
        message: 'user muvafaqiyati blocklandi'

      }
    } catch (error) {
      throw new NotFoundException('user in this id is not found')
    }
  }

  @Patch('/admin/users/:id/verify')
  @UseGuards(RoleGuard)
  @UseGuards(JwtGuard)
  @SetMetadata('roles', ['ADMIN'])
  async verifyUserById(@Param('id') id: string) {
    try {
      await this.usersService.verifyUserById(id)
      return {
        message: 'user muvafaqiyati activlashdi'
      }
    } catch (error) {
      throw new NotFoundException('user in this id is not found')
    }
  }

  @Post('/send-email/link')
  async sendEmail(@Body() email: string) {
    try {
      return this.usersService.sendEmailLink(email)
    } catch (error) {
      throw new Error(error)
    }
  }
}
