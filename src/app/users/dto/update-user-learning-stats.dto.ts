import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty, IsObject } from 'class-validator';

export class UpdateUserLearningStatsDto {
	@ApiProperty({
		description: 'User ID to update learning stats for',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	@IsNotEmpty()
	userId: string;

	@ApiProperty({
		description: 'Learning statistics data',
	})
	@IsObject()
	@IsNotEmpty()
	stats: Record<string, unknown>;
}
