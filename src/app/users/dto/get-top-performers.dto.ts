import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsNumber, Min } from 'class-validator';

export class GetTopPerformersDto {
	@ApiProperty({
		description: 'Maximum number of top performers to return',
		example: 5,
		minimum: 0,
		required: false,
	})
	@IsOptional()
	@IsNumber()
	@Min(0)
	limit?: number;
}
