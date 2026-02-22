import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty } from 'class-validator';

export class VerifyUserEmailDto {
	@ApiProperty({
		description: 'User ID to verify email for',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	@IsNotEmpty()
	userId: string;
}
