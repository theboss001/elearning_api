import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, Min } from 'class-validator';

export class GetInactiveUsersDto {
	@ApiProperty({
		description: 'Number of days since last activity to consider as inactive',
		example: 90,
		minimum: 1,
	})
	@IsNumber()
	@IsNotEmpty()
	@Min(1)
	daysSinceLastActive: number;
}
