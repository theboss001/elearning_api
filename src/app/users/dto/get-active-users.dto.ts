import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, Min } from 'class-validator';

export class GetActiveUsersDto {
	@ApiProperty({
		description: 'Number of days to consider for active users',
		example: 30,
		minimum: 1,
	})
	@IsNumber()
	@IsNotEmpty()
	@Min(1)
	days: number;
}
