import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class GetAllUsersDto {
	@ApiProperty({
		description: 'Query options',
		required: false,
	})
	@IsOptional()
	options?: Record<string, unknown>;
}
