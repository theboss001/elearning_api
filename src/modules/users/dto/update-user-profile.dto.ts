import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty } from 'class-validator';
import { UserProfile } from '@repositories/user-repository/user-repository.interface';

export class UpdateUserProfileDto {
	@ApiProperty({
		description: 'User ID to update profile for',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsUUID()
	@IsNotEmpty()
	userId: string;

	@ApiProperty({
		description: 'Profile data to update',
	})
	@IsNotEmpty()
	profileData: Partial<UserProfile>;
}
