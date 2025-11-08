import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty, IsEnum } from 'class-validator';
import { UserActivationStatusEnum } from '@enums/entities-enums';

export class UpdateUserStatusDto {
	@ApiProperty({
		description: 'User ID to update status for',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	@IsNotEmpty()
	userId: string;

	@ApiProperty({
		description: 'New user status',
		enum: UserActivationStatusEnum,
		example: UserActivationStatusEnum.ACTIVE,
	})
	@IsEnum(UserActivationStatusEnum)
	@IsNotEmpty()
	status: UserActivationStatusEnum;
}
