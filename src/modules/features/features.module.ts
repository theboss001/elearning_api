import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FeatureEntity } from '@entities/feature.entity';
import { FeaturesRepository } from '@repositories/features-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { SetFeatureHandler } from './handlers/commands/set-feature.handler';
import { UpdateFeatureHandler } from './handlers/commands/update-feature.handler';
import { DeleteFeatureHandler } from './handlers/commands/delete-feature.handler';
import { GetFeatureHandler } from './handlers/queries/get-feature.handler';
import { GetFeaturesHandler } from './handlers/queries/get-features.handler';
import { FeaturesController } from '@controllers/features/features.controller';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { FeatureAccessGuard } from './guards/feature-access.guard';
import { Reflector } from '@nestjs/core';

const CommandHandlers = [SetFeatureHandler, UpdateFeatureHandler, DeleteFeatureHandler];
const QueryHandlers = [GetFeatureHandler, GetFeaturesHandler];

@Module({
	imports: [CqrsModule, TypeOrmModule.forFeature([FeatureEntity]), ExceptionsModule],
	controllers: [FeaturesController],
	providers: [
		FeaturesRepository,
		UnitOfWorkService,
		...CommandHandlers,
		...QueryHandlers,
		Reflector,
		FeatureAccessGuard,
	],
	exports: [FeaturesRepository],
})
export class FeaturesModule {}
