import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class GetUserByEmailDto {
	@ApiProperty({
		description: 'User email to search for',
		example: 'user@example.com',
	})
	@IsEmail()
	@IsNotEmpty()
	email: string;

	@ApiProperty({
		description: 'Include password in response',
		example: false,
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	includePassword?: boolean;
}
