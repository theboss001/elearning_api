import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MinLength, IsNumber, Min, Max } from 'class-validator';

export class SearchUsersDto {
	@ApiProperty({
		description: 'Search term for users (searches in name, email, username)',
		example: 'john',
		minLength: 2,
	})
	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	searchTerm: string;

	@ApiProperty({
		description: 'Maximum number of results to return',
		example: 10,
		minimum: 1,
		maximum: 100,
		required: false,
	})
	@IsOptional()
	@IsNumber()
	@Min(1)
	@Max(100)
	limit?: number;

	@ApiProperty({
		description: 'Number of results to skip (for pagination)',
		example: 0,
		minimum: 0,
		required: false,
	})
	@IsOptional()
	@IsNumber()
	@Min(0)
	offset?: number;

	@ApiProperty({
		description: 'Fields to search in (comma-separated)',
		example: 'firstName,lastName,email',
		required: false,
	})
	@IsOptional()
	@IsString()
	fields?: string;
}
