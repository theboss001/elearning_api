import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsEnum } from 'class-validator';
import { UserActivationStatusEnum } from '@enums/entities-enums';

export class GetUsersByStatusDto {
	@ApiProperty({
		description: 'User activation status to filter by',
		enum: UserActivationStatusEnum,
		example: UserActivationStatusEnum.ACTIVE,
	})
	@IsEnum(UserActivationStatusEnum)
	@IsNotEmpty()
	status: UserActivationStatusEnum;
}
