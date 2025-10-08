import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { Scope, State, FeatureType } from '@app-types/feature-toggle';
import { FeatureTypeEnum, ScopeEnum, StateEnum } from '@enums/entites-enums';

export class SetFeatureDto {
	@ApiProperty({ description: 'Unique feature key', example: 'payments.card.enable' })
	@IsString()
	@Length(1, 255)
	key!: string;

	@ApiProperty({ description: 'Feature scope', enum: ScopeEnum })
	@IsEnum(ScopeEnum)
	scope!: Scope;

	@ApiProperty({ description: 'Feature state', enum: StateEnum })
	@IsEnum(StateEnum)
	state!: State;

	@ApiProperty({ description: 'Feature type', enum: FeatureTypeEnum })
	@IsEnum(FeatureTypeEnum)
	type!: FeatureTypeEnum;

	@ApiProperty({ description: 'Enabled flag', example: true })
	@IsBoolean()
	enabled!: boolean;

	@ApiProperty({ description: 'Optional description', required: false, maxLength: 500 })
	@IsEnum(FeatureTypeEnum)
	featureType!: FeatureType;

	@ApiProperty({ description: 'Optional description', required: false, maxLength: 500 })
	@IsOptional()
	@IsString()
	@Length(0, 500)
	description?: string;
}
