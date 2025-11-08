import { ImportsType, ProvidersType } from '@app-types/app-modules';
import { Module } from '@nestjs/common';
import { ExceptionsService } from './exceptions.service';
import { FeatureExceptionsService } from './feature-exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

const ExceptionsProviders: ProvidersType = [
	{
		provide: AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE,
		useClass: ExceptionsService,
	},
	FeatureExceptionsService,
];

const ExceptionsImports: ImportsType = [];

const ExceptionsExports = [
	AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE,
	FeatureExceptionsService,
];

@Module({
	imports: [...ExceptionsImports],
	providers: [...ExceptionsProviders],
	exports: [...ExceptionsExports],
})
export class ExceptionsModule {}
