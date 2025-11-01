import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, ArrayMinSize, IsUUID } from 'class-validator';
import { UserActivationStatusEnum } from '@enums/entites-enums';

export class BulkUpdateUsersDto {
	@ApiProperty({
		description: 'Array of user IDs to update',
		type: [String],
		example: [
			'a1b2c3d4-e5f6-7890-1234-567890abcdef',
			'b2c3d4e5-f6g7-8901-2345-678901bcdefg',
		],
	})
	@IsArray()
	@ArrayMinSize(1)
	@IsUUID(4, { each: true })
	userIds: string[];

	@ApiProperty({
		description: 'Update data for bulk operation',
	})
	@IsNotEmpty()
	updateData: {
		status?: UserActivationStatusEnum;
		subscription?: Record<string, unknown>;
	};
}
