import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty, IsOptional } from 'class-validator';

export class GetUserByIdDto {
	@ApiProperty({
		description: 'User ID to retrieve',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	@IsNotEmpty()
	userId: string;

	@ApiProperty({
		description: 'Query options',
		required: false,
	})
	@IsOptional()
	options?: any;
}
