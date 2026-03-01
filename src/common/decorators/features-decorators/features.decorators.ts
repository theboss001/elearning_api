import { FEATURE_ACCESS_METADATA_KEY, FeatureAccessGuard } from "@app/features";
import { IFeatureAccessConfig } from "@interfaces/features";
import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common";


export function FeatureAccess(config: IFeatureAccessConfig) {
	return applyDecorators(
		SetMetadata(FEATURE_ACCESS_METADATA_KEY, config),
		UseGuards(FeatureAccessGuard),
	);
}
