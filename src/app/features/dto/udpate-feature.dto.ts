import { OmitType, PartialType } from '@nestjs/swagger';
import { SetFeatureDto } from './set-feature.dto';

export class UpdateFeatureDto extends PartialType(OmitType(SetFeatureDto, ['key'] as const)) {}
