import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty, IsEnum } from 'class-validator';
import { UserActivationStatusEnum } from '@enums/entities-enums';

export class UpdateUserStatusDto {
	@ApiProperty({
		description: 'New user status',
		enum: UserActivationStatusEnum,
		example: UserActivationStatusEnum.ACTIVE,
	})
	@IsEnum(UserActivationStatusEnum)
	@IsNotEmpty()
	status: UserActivationStatusEnum;
}
