import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty } from 'class-validator';

export class GetUsersByCountryDto {
	@ApiProperty({
		description: 'Country ID to filter users',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	@IsNotEmpty()
	countryId: string;
}
