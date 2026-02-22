/**
 * Command to follow an instructor
 *
 * @class FollowInstructorCommand
 * @description Allows a user to follow an instructor, adding them to the instructor's followers list.
 * This operation increments the instructor's follower count and creates a relationship between the user and instructor.
 *
 * @example
 * ```typescript
 * const command = new FollowInstructorCommand(
 *   'instructor-123',
 *   'user-456',
 *   'en'
 * );
 * ```
 */
export class FollowInstructorCommand {
	constructor(
		/** The ID of the instructor to follow */
		public readonly instructorId: string,
		/** The ID of the user who is following */
		public readonly userId: string,
		/** Optional language code for i18n responses (e.g., 'en', 'fr') */
		public readonly lang?: string,
	) {}
}
