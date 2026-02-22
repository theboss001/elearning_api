import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GetUserByUsernameDto {
	@ApiProperty({
		description: 'Username to search for',
		example: 'johndoe',
	})
	@IsString()
	@IsNotEmpty()
	userName: string;
}
