import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FeatureEntity } from '@entities/feature.entity';
import { FeaturesRepository } from '@repositories/features-repository';
import { SetFeatureHandler } from './handlers/commands/execute-set-feature.handler';
import { UpdateFeatureHandler } from './handlers/commands/execute-update-feature.handler';
import { DeleteFeatureHandler } from './handlers/commands/execute-delete-feature.handler';
import { GetFeatureHandler } from './handlers/queries/execute-get-feature.handler';
import { GetFeaturesHandler } from './handlers/queries/execute-get-features.handler';
import { FeaturesController } from '@app/features/features.controller';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { FeatureAccessGuard } from './guards/feature-access.guard';
import { Reflector } from '@nestjs/core';
import { UnitOfWork } from '@repositories/unit-of-work';

const CommandHandlers = [SetFeatureHandler, UpdateFeatureHandler, DeleteFeatureHandler];
const QueryHandlers = [GetFeatureHandler, GetFeaturesHandler];

@Module({
	imports: [CqrsModule, TypeOrmModule.forFeature([FeatureEntity]), ExceptionsModule],
	controllers: [FeaturesController],
	providers: [
		FeaturesRepository,
		...CommandHandlers,
		...QueryHandlers,
		Reflector,
		FeatureAccessGuard,
		UnitOfWork,
	],
	exports: [FeaturesRepository],
})
export class FeaturesModule {}
