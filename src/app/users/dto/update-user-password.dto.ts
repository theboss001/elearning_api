import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class UpdateUserPasswordDto {
	@ApiProperty({
		description: 'User ID to update password for',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	@IsNotEmpty()
	userId: string;

	@ApiProperty({
		description: 'New password',
		example: 'newSecurePassword123',
		minLength: 8,
	})
	@IsString()
	@IsNotEmpty()
	@MinLength(8)
	newPassword: string;
}
