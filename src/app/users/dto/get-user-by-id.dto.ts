import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class GetUserByIdDto {
	@ApiProperty({
		description: 'User ID to retrieve',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	@IsNotEmpty()
	userId: string;

	@ApiProperty({
		description: 'Include password in response (for admin purposes)',
		example: false,
		required: false,
		default: false,
	})
	@IsOptional()
	@IsBoolean()
	includePassword?: boolean;

	@ApiProperty({
		description: 'Include related entities (courses, certificates, etc.)',
		example: false,
		required: false,
		default: false,
	})
	@IsOptional()
	@IsBoolean()
	includeRelations?: boolean;
}
