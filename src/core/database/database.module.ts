import { Global, Module } from '@nestjs/common';
import RedisService from './redis.service';
import PrismaService from './prisma.service';
import { seederModule } from './seeders/seeders.module';
@Global()
@Module({
  imports: [seederModule],
  providers: [RedisService, PrismaService],
  exports: [RedisService, PrismaService],
})
export class DatabaseModule { }
