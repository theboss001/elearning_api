import { ImportsType, ProvidersType } from '@app-types/app-modules';
import { Module } from '@nestjs/common';
import { ExceptionsService } from './exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

const ExceptionsProviders: ProvidersType = [
  {
    provide: AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE,
    useClass: ExceptionsService,
  },
  ExceptionsService,
];

const ExceptionsImports: ImportsType = [];

const ExceptionsExports = [
  AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE,
  ExceptionsService,
];

@Module({
  imports: [...ExceptionsImports],
  providers: [...ExceptionsProviders],
  exports: [...ExceptionsExports],
})
export class ExceptionsModule {}
