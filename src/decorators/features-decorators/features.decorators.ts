import { SetMetadata, UseGuards, applyDecorators } from '@nestjs/common';
import { IFeatureAccessConfig } from '@interfaces/features';
import {
	FeatureAccessGuard,
	FEATURE_ACCESS_METADATA_KEY,
} from '../../modules/features/guards/feature-access.guard';

export function FeatureAccess(config: IFeatureAccessConfig) {
	return applyDecorators(
		SetMetadata(FEATURE_ACCESS_METADATA_KEY, config),
		UseGuards(FeatureAccessGuard),
	);
}
