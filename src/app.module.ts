import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppConfigModule } from './config/config.module';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { AppFiltersModule } from '@filters/filters.module';

@Module({
  imports: [AppConfigModule, ExceptionsModule, AppFiltersModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
