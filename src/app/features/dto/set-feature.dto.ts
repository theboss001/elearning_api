import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString, Length, Matches } from 'class-validator';
import { FeatureTypeEnum, ScopeEnum, StateEnum } from '@enums/entities-enums';
import { FEATURE_KEY_FORMAT } from '@utils/feature-constants';

export class SetFeatureDto {
	@ApiProperty({
		description: 'Unique feature key',
		example: 'payments.card.enable',
	})
	@Matches(FEATURE_KEY_FORMAT, {
		message: 'Invalid feature key format',
	})
	@Length(1, 255)
	key!: string;

	@ApiProperty({ description: 'Feature scope', enum: ScopeEnum })
	@IsEnum(ScopeEnum)
	scope!: ScopeEnum;

	@ApiProperty({ description: 'Feature state', enum: StateEnum })
	@IsEnum(StateEnum)
	state!: StateEnum;

	@ApiProperty({ description: 'Feature type', enum: FeatureTypeEnum })
	@IsEnum(FeatureTypeEnum)
	type!: FeatureTypeEnum;

	@ApiProperty({ description: 'Enabled flag', example: true })
	@IsBoolean()
	enabled!: boolean;

	@ApiProperty({
		description: 'Optional description',
		required: false,
		maxLength: 500,
	})
	@IsOptional()
	@IsString()
	@Length(0, 500)
	description?: string;
}
