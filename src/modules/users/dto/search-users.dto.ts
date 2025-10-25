import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class SearchUsersDto {
	@ApiProperty({
		description: 'Search term for users',
		example: 'john',
		minLength: 2,
	})
	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	searchTerm: string;

	@ApiProperty({
		description: 'Search options',
		required: false,
	})
	@IsOptional()
	options?: any;
}
