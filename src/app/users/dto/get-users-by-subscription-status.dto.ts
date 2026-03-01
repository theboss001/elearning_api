import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsEnum } from 'class-validator';
import { SubscriptionStatusEnum } from '@enums/entities-enums';

export class GetUsersBySubscriptionStatusDto {
	@ApiProperty({
		description: 'Subscription status to filter by',
		enum: SubscriptionStatusEnum,
		example: SubscriptionStatusEnum.ACTIVE,
	})
	@IsEnum(SubscriptionStatusEnum)
	@IsNotEmpty()
	status: SubscriptionStatusEnum;
}
