import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRefreshTokenDto {
	@ApiProperty({
		description: 'The refresh token to be refreshed',
		example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
	})
	@IsString()
	@IsNotEmpty()
	tokenToRefresh: string;
}
