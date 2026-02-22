import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsNumber, Min } from 'class-validator';

export class GetLeaderboardDto {
	@ApiProperty({
		description: 'Maximum number of users to return',
		example: 10,
		minimum: 0,
		required: false,
	})
	@IsOptional()
	@IsNumber()
	@Min(0)
	limit?: number;
}
