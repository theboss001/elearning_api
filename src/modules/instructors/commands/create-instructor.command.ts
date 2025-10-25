/**
 * Command to create a new instructor profile
 *
 * @class CreateInstructorCommand
 * @description Creates a new instructor profile associated with an existing user.
 * The instructor will be created with PENDING verification status and ACTIVE status by default.
 * The 'featured' flag is always set to false on creation and can only be modified by admins.
 * Authentication is handled through the UserEntity, not the InstructorEntity.
 *
 * @example
 * ```typescript
 * const command = new CreateInstructorCommand(
 *   'user-123',
 *   'John',
 *   'Doe',
 *   'https://example.com/profile.jpg',
 *   'Web Development',
 *   ['React', 'Node.js'],
 *   'country-id',
 *   'MASTERS',
 *   ['AWS Certified'],
 *   5,
 *   'Experienced developer...',
 *   'UTC',
 *   'Interactive',
 *   ['video', 'slides'],
 *   'john@example.com',
 *   'https://johndoe.com',
 *   { linkedin: 'https://linkedin.com/in/johndoe' },
 *   ['lang-1', 'lang-2'],
 *   'AVAILABLE',
 *   'Additional notes',
 *   'en'
 * );
 * ```
 */
export class CreateInstructorCommand {
	constructor(
		/** The ID of the user to associate with this instructor profile */
		public readonly userId: string,
		/** First name of the instructor */
		public readonly firstName: string,
		/** Last name of the instructor */
		public readonly lastName: string,
		/** URL to the instructor's profile picture */
		public readonly profilePictureUrl: string,
		/** Primary area of expertise (e.g., 'Web Development', 'Data Science') */
		public readonly expertiseArea: string,
		/** Array of specialized skills or topics */
		public readonly specializations: string[],
		/** ID of the country where the instructor is based */
		public readonly countryId: string,
		/** Education level (e.g., 'BACHELORS', 'MASTERS', 'PHD') */
		public readonly educationLevel: string,
		/** Array of professional certifications */
		public readonly certifications: string[],
		/** Years of teaching/professional experience */
		public readonly experienceYear: number,
		/** Optional biographical information about the instructor */
		public readonly bio?: string,
		/** Optional timezone (e.g., 'UTC', 'America/New_York') */
		public readonly timezone?: string,
		/** Optional teaching style description */
		public readonly teachingStyle?: string,
		/** Optional preferred content formats (e.g., ['video', 'text', 'interactive']) */
		public readonly contentFormatPreferences?: string[],
		/** Optional contact email (may differ from user account email) */
		public readonly contactEmail?: string,
		/** Optional personal or professional website URL */
		public readonly website?: string,
		/** Optional social media profile links */
		public readonly socialLinks?: Record<string, string>,
		/** Optional array of language IDs the instructor can teach in */
		public readonly languageIds?: string[],
		/** Optional availability status (defaults to 'PENDING_VERIFICATION') */
		public readonly availabilityStatus?: string,
		/** Optional administrative notes (internal use) */
		public readonly notes?: string,
		/** Optional user password for authentication */
		public readonly password?: string,
		/** Optional language code for i18n responses (e.g., 'en', 'fr') */
		public readonly lang?: string,
	) {}
}
