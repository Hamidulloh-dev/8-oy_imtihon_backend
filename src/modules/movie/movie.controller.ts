import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { MovieService } from './movie.service';
import path from 'path';
import { Request, Response } from 'express';
import { JwtGuard } from 'src/common/guards/jwt.guard';

@Controller('movie')
export class MovieController {
  constructor(private readonly movieService: MovieService) { }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: 'uploads',
        filename: (req, file, callback) => {
          const mimeType = path.extname(file.originalname);
          const fileName = `${Date.now()}${mimeType}`;
          callback(null, fileName);
        },
      }),
    }),
  )
  async uploadVideo(@UploadedFile() file: Express.Multer.File, @Body() body: any, @Req() req: Request) {
    const id = '69c77a86-a8d4-4022-b872-b2f2e1c1e7fa'
    return await this.movieService.uploadVideo(file, body, id);
  }
  @Get('/:id')
  async watchVideo(
    @Param('id') id: string,
    @Query('quality') quality: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const param = id;
    const contentRange = req.headers.range;
    console.log(contentRange);
    await this.movieService.watchVideo(
      param,
      quality,
      contentRange as string,
      res,
    );
  }

  @Get('/videos/:id')
  async videoDetails(
    @Param('id') id: string
  ) {
    try {
      const user = await this.movieService.videoDetails(id)
      console.log(user);
      return user
    } catch (error) {
      throw new NotFoundException(error)
    }
  }
}
