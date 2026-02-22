import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty, IsString, IsDateString } from 'class-validator';
import { SubscriptionStatusEnum } from '@enums/entities-enums';

export class UpdateUserSubscriptionDto {
	@ApiProperty({
		description: 'User ID to update subscription for',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	@IsNotEmpty()
	userId: string;

	@ApiProperty({
		description: 'Subscription plan ID',
		example: 'premium-plan-123',
	})
	@IsString()
	@IsNotEmpty()
	planId: string;

	@ApiProperty({
		description: 'Subscription status',
		enum: SubscriptionStatusEnum,
		example: SubscriptionStatusEnum.ACTIVE,
	})
	@IsNotEmpty()
	status: SubscriptionStatusEnum;

	@ApiProperty({
		description: 'Subscription start date',
		example: '2025-01-01T00:00:00.000Z',
	})
	@IsDateString()
	@IsNotEmpty()
	startDate: Date;

	@ApiProperty({
		description: 'Subscription end date',
		example: '2025-12-31T23:59:59.999Z',
	})
	@IsDateString()
	@IsNotEmpty()
	endDate: Date;
}
