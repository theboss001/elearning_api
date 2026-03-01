import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty } from 'class-validator';
import { UserProfile } from '@repositories/user-repository/user-repository.interface';

export class UpdateUserProfileDto {
	@ApiProperty({
		description: 'Profile data to update',
	})
	@IsNotEmpty()
	profileData: Partial<UserProfile>;
}
