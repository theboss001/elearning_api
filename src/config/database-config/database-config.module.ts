import { Module } from '@nestjs/common';
import { DatabaseConfigService } from './database-config.service';
import { ConfigModule } from '@nestjs/config';
import { databaseConfig } from './database.config';
import {
  ExportsType,
  ImportsType,
  ProvidersType,
  ControllersType,
} from '@app-types/app-modules';
import { AppProvidersTokens } from '@utils/app-constants';
import { EnvironmentConfigModule } from '@config/environment-config/environment-config.module';

const DatabaseConfigProviders: ProvidersType = [
  {
    provide: AppProvidersTokens.APP_DATABASE_CONFIG_SERVICE,
    useClass: DatabaseConfigService,
  },
];

const DatabaseConfigImports: ImportsType = [
  ConfigModule.forFeature(databaseConfig),
  EnvironmentConfigModule,
];

const DatabaseConfigExports: ExportsType = [
  AppProvidersTokens.APP_DATABASE_CONFIG_SERVICE,
];

const DatabaseConfigControllers: ControllersType = [];

@Module({
  imports: [...DatabaseConfigImports],
  providers: [...DatabaseConfigProviders],
  controllers: [...DatabaseConfigControllers],
  exports: [...DatabaseConfigExports],
})
export class DatabaseConfigModule {}
