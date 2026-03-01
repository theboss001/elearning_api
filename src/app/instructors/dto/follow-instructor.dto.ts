import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsOptional } from 'class-validator';

/**
 * DTO for following an instructor
 *
 * @class FollowInstructorDto
 * @description Data transfer object for follow/unfollow instructor operations.
 * Used to validate user ID when following or unfollowing an instructor.
 *
 * @example
 * ```typescript
 * const dto: FollowInstructorDto = {
 *   userId: 'a1b2c3d4-e5f6-7890-1234-567890abcdef'
 * };
 * ```
 */
export class FollowInstructorDto {
	/**
	 * The UUID of the user who wants to follow the instructor
	 * @type {string}
	 * @example 'a1b2c3d4-e5f6-7890-1234-567890abcdef'
	 */
	@ApiPropertyOptional({
		description: 'User ID who wants to follow the instructor',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@IsOptional()
	@IsUUID()
	userId?: string;
}
