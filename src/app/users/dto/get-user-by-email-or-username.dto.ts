import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GetUserByEmailOrUsernameDto {
	@ApiProperty({
		description: 'Email or username to search for',
		example: 'user@example.com or johndoe',
	})
	@IsString()
	@IsNotEmpty()
	identifier: string;
}
