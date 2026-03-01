import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';
import { UpdateUserDto } from './update-user.dto';
import {
	UserProfile,
	SubscriptionData,
	LearningStats,
} from '@repositories/user-repository/user-repository.interface';

/**
 * Update User Request DTO
 *
 * Wraps update data for comprehensive user updates.
 * Supports updating user entity, profile, subscription, and learning stats separately or together.
 */
export class UpdateUserRequestDto {
	@ApiProperty({
		description: 'User entity fields to update',
		type: UpdateUserDto,
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => UpdateUserDto)
	user?: UpdateUserDto;

	@ApiProperty({
		description: 'Profile data to update',
		required: false,
	})
	@IsOptional()
	profile?: Partial<UserProfile>;

	@ApiProperty({
		description: 'Subscription data to update',
		required: false,
	})
	@IsOptional()
	subscription?: Partial<SubscriptionData>;

	@ApiProperty({
		description: 'Learning statistics to update',
		required: false,
	})
	@IsOptional()
	learningStats?: Partial<LearningStats>;
}
