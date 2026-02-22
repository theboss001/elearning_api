/**
 * Command to unfollow an instructor
 *
 * @class UnfollowInstructorCommand
 * @description Allows a user to unfollow an instructor, removing them from the instructor's followers list.
 * This operation decrements the instructor's follower count and removes the relationship between the user and instructor.
 *
 * @example
 * ```typescript
 * const command = new UnfollowInstructorCommand(
 *   'instructor-123',
 *   'user-456',
 *   'en'
 * );
 * ```
 */
export class UnfollowInstructorCommand {
	constructor(
		/** The ID of the instructor to unfollow */
		public readonly instructorId: string,
		/** The ID of the user who is unfollowing */
		public readonly userId: string,
		/** Optional language code for i18n responses (e.g., 'en', 'fr') */
		public readonly lang?: string,
	) {}
}
