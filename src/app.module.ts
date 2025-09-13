import { Module } from '@nestjs/common';
import { CoreModule } from './core/core.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { AccountSettingsModule } from './modules/account-settings/account-settings.module';
import { SubscriptionModule } from './modules/subscription/subscription.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { CommentsModule } from './modules/comments/comments.module';
import { MovieModule } from './modules/movie/movie.module';
import { LikeModule } from './modules/like/like.module';
import { PlaylistVideoModule } from './modules/playlist-video/playlist-video.module';
import { PlaylistModule } from './modules/playlist/playlist.module';

@Module({
  imports: [UsersModule,AuthModule, AccountSettingsModule,MovieModule,SubscriptionModule,
      CoreModule,
      ServeStaticModule.forRoot({
        rootPath: join(process.cwd(), 'uploads'),
      }),
      CommentsModule,
      LikeModule,
      PlaylistVideoModule,
      PlaylistModule,],
  controllers: [],
  providers: [],
})
export class AppModule {}
