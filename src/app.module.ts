import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppConfigModule } from './config/config.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseConfigService } from '@config/database-config/database-config.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { DatabaseConfigModule } from '@config/database-config/database-config.module';

@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [DatabaseConfigModule],
      useFactory: (databaseConfigService: DatabaseConfigService) => {
        return databaseConfigService.typeOrmConfig;
      },
      inject: [AppProvidersTokens.APP_DATABASE_CONFIG_SERVICE],
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
