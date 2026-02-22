/**
 * Command to update an existing instructor profile
 *
 * @class UpdateInstructorCommand
 * @description Updates one or more fields of an existing instructor profile.
 * All fields in the updates object are optional - only provided fields will be updated.
 * Administrative fields like 'featured', 'commissionRate', and 'verificationStatus' should typically only be modified by admins.
 *
 * @example
 * ```typescript
 * const command = new UpdateInstructorCommand(
 *   'instructor-123',
 *   {
 *     bio: 'Updated bio with more experience',
 *     experienceYear: 6,
 *     socialLinks: {
 *       linkedin: 'https://linkedin.com/in/updated',
 *       twitter: 'https://twitter.com/updated'
 *     },
 *     onboardingCompleted: true
 *   },
 *   'en'
 * );
 * ```
 */
export class UpdateInstructorCommand {
	constructor(
		/** The ID of the instructor to update */
		public readonly id: string,
		/** Object containing the fields to update (all fields are optional) */
		public readonly updates: {
			/** Optional first name update */
			firstName?: string;
			/** Optional last name update */
			lastName?: string;
			/** Optional bio/description update */
			bio?: string;
			/** Optional profile picture URL update */
			profilePictureUrl?: string;
			/** Optional expertise area update */
			expertiseArea?: string;
			/** Optional specializations array update */
			specializations?: string[];
			/** Optional country ID update */
			countryId?: string;
			/** Optional education level update */
			educationLevel?: string;
			/** Optional certifications array update */
			certifications?: string[];
			/** Optional years of experience update */
			experienceYear?: number;
			/** Optional timezone update */
			timezone?: string;
			/** Optional teaching style update */
			teachingStyle?: string;
			/** Optional content format preferences update */
			contentFormatPreferences?: string[];
			/** Optional availability status update */
			availabilityStatus?: string;
			/** Optional verification status update (admin only) */
			verificationStatus?: string;
			/** Optional status update (admin only) */
			status?: string;
			/** Optional contact email update */
			contactEmail?: string;
			/** Optional website URL update */
			website?: string;
			/** Optional social media links update */
			socialLinks?: Record<string, string>;
			/** Optional language IDs array update */
			languageIds?: string[];
			/** Optional featured flag update (admin only) */
			featured?: boolean;
			/** Optional commission rate update (admin only) */
			commissionRate?: number;
			/** Optional suspension reason (admin only) */
			suspensionReason?: string;
			/** Optional administrative notes update */
			notes?: string;
			/** Optional onboarding completion status update */
			onboardingCompleted?: boolean;
		},
		/** Optional language code for i18n responses (e.g., 'en', 'fr') */
		public readonly lang?: string,
	) {}
}
