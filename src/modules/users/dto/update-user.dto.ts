import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty } from 'class-validator';
import { UpdateUserData } from '@repositories/user-repository/user-repository.interface';

export class UpdateUserDto {
	@ApiProperty({
		description: 'User ID to update',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	@IsNotEmpty()
	userId: string;

	@ApiProperty({
		description: 'User update data',
	})
	@IsNotEmpty()
	updateData: UpdateUserData;
}
